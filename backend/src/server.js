import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDatabase, validateMongoUri } from './config/db.js';
import mongoose from 'mongoose';

const DEV_DEFAULT_JWT = 'dev_only_pocketprint_change_before_production_deployment';

function validateProductionEnvironment() {
  if (env.nodeEnv !== 'production') return;

  try {
    validateMongoUri(env.mongoUri, env.nodeEnv);
  } catch (error) {
    console.error(`FATAL: ${error.message}`);
    process.exit(1);
  }

  if (!env.jwtSecret || env.jwtSecret.length < 32 || env.jwtSecret === DEV_DEFAULT_JWT) {
    console.error(
      'FATAL: In production, JWT_SECRET must be at least 32 characters and not the development default.'
    );
    process.exit(1);
  }
}

async function startServer() {
  validateProductionEnvironment();

  try {
    await connectDatabase();
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    if (env.nodeEnv === 'production') {
      process.exit(1);
    }
    console.warn('Starting server in development mode without an active MongoDB connection.');
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`PocketPrint API running on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
