import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import ApiError from '../utils/ApiError.js';
import { isCloudinaryConfigured, uploadToCloudinary } from '../config/cloudinary.js';

export const uploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png']);

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
]);

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, uploadsDir);
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    cb(null, safeName);
  },
});

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(
      new ApiError(
        400,
        `Unsupported file type (${file.originalname}). Allowed formats: PDF, DOC, DOCX, JPG, PNG.`
      )
    );
  }
  cb(null, true);
};

export const uploadAttachments = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB per file
    files: 5,
  },
}).array('attachments', 5);

/**
 * Normalizes uploaded multer files into attachment metadata objects.
 */
export async function processUploadedFiles(files = []) {
  if (!files || files.length === 0) {
    return [];
  }

  const useCloudinary = isCloudinaryConfigured();
  const processed = [];

  for (const file of files) {
    if (useCloudinary) {
      const result = await uploadToCloudinary(file.path);
      fs.unlink(file.path, () => {});
      processed.push({
        filename: result.public_id,
        originalName: file.originalname,
        fileName: file.originalname,
        mimeType: file.mimetype,
        fileType: file.mimetype,
        size: file.size,
        url: result.secure_url,
        fileUrl: result.secure_url,
        storage: 'cloudinary',
      });
    } else {
      const localUrl = `/uploads/${file.filename}`;
      processed.push({
        filename: file.filename,
        originalName: file.originalname,
        fileName: file.originalname,
        mimeType: file.mimetype,
        fileType: file.mimetype,
        size: file.size,
        url: localUrl,
        fileUrl: localUrl,
        storage: 'local',
      });
    }
  }

  return processed;
}

export function deleteStoredFile(attachment) {
  if (!attachment || attachment.storage !== 'local' || !attachment.filename) return;
  const safeBasename = path.basename(attachment.filename);
  const fullPath = path.join(uploadsDir, safeBasename);
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, () => {});
  }
}
