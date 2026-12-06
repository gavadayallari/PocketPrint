import mongoose from 'mongoose';
import { env } from './env.js';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;

export function getDatabaseState() {
  return READY_STATE_LABELS[mongoose.connection.readyState] || 'unknown';
}

export function validateMongoUri(uri, nodeEnv = env.nodeEnv) {
  if (!uri) {
    throw new Error('MONGO_URI environment variable is required.');
  }

  if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
    throw new Error(
      'Invalid MONGO_URI scheme. Expected connection string starting with "mongodb://" or "mongodb+srv://" (check for quotes or whitespace).'
    );
  }

  if (uri.includes('<db_password>') || uri.includes('<password>')) {
    throw new Error(
      'MONGO_URI still contains a placeholder password (<db_password>). Replace it with your URL-encoded Atlas user password.'
    );
  }

  if (
    nodeEnv === 'production' &&
    (uri.includes('127.0.0.1') || uri.includes('localhost'))
  ) {
    throw new Error(
      'Local MongoDB URI is not allowed when NODE_ENV=production. Configure your MongoDB Atlas connection string in MONGO_URI.'
    );
  }
}

function classifyConnectionError(error) {
  const msg = error?.message || '';
  if (error?.code === 8000 || error?.code === 18 || /authentication failed/i.test(msg)) {
    return new Error(
      'MongoDB Atlas authentication failed. Verify the database username, ensure special characters in the password are URL-encoded, and check Database Access permissions.'
    );
  }
  if (error?.name === 'MongooseServerSelectionError' || /ENOTFOUND|ETIMEDOUT|ECONNREFUSED/i.test(msg)) {
    return new Error(
      `Cannot reach MongoDB cluster (${msg}). Verify your Atlas hostname and ensure your server IP (or 0.0.0.0/0 for Render) is allowed in Atlas Network Access.`
    );
  }
  return error;
}

export function hasExplicitDbName(uri) {
  const withoutQuery = uri.split('?')[0];
  const schemeEnd = withoutQuery.indexOf('://');
  if (schemeEnd === -1) return false;
  const afterScheme = withoutQuery.slice(schemeEnd + 3);
  const firstSlash = afterScheme.indexOf('/');
  if (firstSlash === -1) return false;
  return afterScheme.slice(firstSlash + 1).trim().length > 0;
}

export async function connectDatabase() {
  const uri = env.mongoUri;
  validateMongoUri(uri, env.nodeEnv);

  mongoose.set('strictQuery', true);

  if (!listenersRegistered) {
    mongoose.connection.on('error', (err) => {
      console.error('[MongoDB] Runtime connection error:', err.message);
    });
    mongoose.connection.on('disconnected', () => {
      console.warn('[MongoDB] Connection disconnected.');
    });
    listenersRegistered = true;
  }

  try {
    const connectOptions = {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    };
    if (!hasExplicitDbName(uri)) {
      connectOptions.dbName = 'pocketprint';
    }

    const connection = await mongoose.connect(uri, connectOptions);

    console.log(`MongoDB connected: ${connection.connection.host}/${connection.connection.name}`);
    return connection;
  } catch (error) {
    throw classifyConnectionError(error);
  }
}
