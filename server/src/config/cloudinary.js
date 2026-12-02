import { v2 as cloudinary } from 'cloudinary';

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export function configureCloudinary() {
  if (!isCloudinaryConfigured()) {
    return false;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  return true;
}

export async function uploadToCloudinary(filePath, folder = 'writeflow/attachments') {
  if (!configureCloudinary()) {
    throw new Error('Cloudinary is not configured');
  }

  return cloudinary.uploader.upload(filePath, {
    folder,
    resource_type: 'auto',
  });
}

export default cloudinary;
