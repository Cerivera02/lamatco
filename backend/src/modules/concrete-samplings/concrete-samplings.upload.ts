import multer from 'multer';
import { ValidationError } from '../../shared/errors/AppError';
import {
  ALLOWED_SLUMP_PHOTO_MIME_TYPES,
  MAX_SLUMP_PHOTO_BYTES,
  MAX_SLUMP_PHOTOS,
} from './concrete-samplings.storage';

export const slumpPhotosUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: MAX_SLUMP_PHOTOS,
    fileSize: MAX_SLUMP_PHOTO_BYTES,
  },
  fileFilter: (_req, file, callback) => {
    if (!ALLOWED_SLUMP_PHOTO_MIME_TYPES.has(file.mimetype)) {
      callback(
        new ValidationError('Solo se permiten imágenes JPG, PNG o WebP', {
          photos: ['Formato de imagen no permitido'],
        }),
      );
      return;
    }

    callback(null, true);
  },
});

export function handleMulterError(error: unknown): ValidationError {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return new ValidationError('Cada fotografía debe pesar menos de 5 MB', {
        photos: ['Archivo demasiado grande'],
      });
    }

    if (error.code === 'LIMIT_FILE_COUNT' || error.code === 'LIMIT_UNEXPECTED_FILE') {
      return new ValidationError(`Puedes subir hasta ${MAX_SLUMP_PHOTOS} fotografías`, {
        photos: ['Demasiados archivos'],
      });
    }
  }

  if (error instanceof ValidationError) {
    return error;
  }

  return new ValidationError('No se pudieron procesar las fotografías');
}
