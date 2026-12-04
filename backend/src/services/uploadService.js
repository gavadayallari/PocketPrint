import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';
import { ApiError } from '../middleware/errorMiddleware.js';

const PLACEHOLDER_VALUES = new Set([
  '',
  'your_cloud_name',
  'your_api_key',
  'your_api_secret',
]);

export function isCloudinaryConfigured() {
  return (
    !PLACEHOLDER_VALUES.has(env.cloudinaryCloudName.trim()) &&
    !PLACEHOLDER_VALUES.has(env.cloudinaryApiKey.trim()) &&
    !PLACEHOLDER_VALUES.has(env.cloudinaryApiSecret.trim())
  );
}

export async function uploadProductImageBuffer(fileBuffer, mimetype) {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(
      503,
      'Cloudinary image upload is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to backend/.env, or enter a valid image URL directly.'
    );
  }

  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
    secure: true,
  });

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'pocketprint/products',
        resource_type: 'image',
      },
      (error, result) => {
        if (error || !result) {
          return reject(
            new ApiError(502, error?.message || 'Failed to upload image to Cloudinary.')
          );
        }
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
        });
      }
    );

    if (!mimetype.startsWith('image/')) {
      return reject(new ApiError(400, 'Only image files are supported.'));
    }

    stream.end(fileBuffer);
  });
}

