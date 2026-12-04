import { env } from '../config/env.js';
import { getDatabaseState } from '../config/db.js';

export function getHealthStatus(_req, res) {
  const databaseState = getDatabaseState();
  const isHealthy = databaseState === 'connected';

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'ok' : 'degraded',
    service: 'pocketprint-api',
    environment: env.nodeEnv,
    database: databaseState,
    timestamp: new Date().toISOString(),
  });
}

