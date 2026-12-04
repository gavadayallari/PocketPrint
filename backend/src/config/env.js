import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

function normalizeOrigin(origin) {
  return origin.trim().replace(/\/+$/, '');
}

export const env = {
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  // Never fall back to local MongoDB in production
  get mongoUri() {
    const configured = (process.env.MONGO_URI || '').trim().replace(/^["']|["']$/g, '');
    if (configured) return configured;
    return isProduction ? '' : 'mongodb://127.0.0.1:27017/pocketprint';
  },
  corsOrigins: (process.env.CORS_ORIGIN || (isProduction ? '' : 'http://localhost:5173'))
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean),
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  get razorpayKeyId() {
    return process.env.RAZORPAY_KEY_ID || '';
  },
  get razorpayKeySecret() {
    return process.env.RAZORPAY_KEY_SECRET || '';
  },
  get cloudinaryCloudName() {
    return process.env.CLOUDINARY_CLOUD_NAME || '';
  },
  get cloudinaryApiKey() {
    return process.env.CLOUDINARY_API_KEY || '';
  },
  get cloudinaryApiSecret() {
    return process.env.CLOUDINARY_API_SECRET || '';
  },
};
