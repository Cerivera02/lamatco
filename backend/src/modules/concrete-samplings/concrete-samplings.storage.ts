import path from 'node:path';
import { env } from '../../config/env';
import { ConcreteSamplingAttachmentKind } from './concrete-samplings.types';

export const MAX_SLUMP_PHOTOS = 10;
export const MAX_SLUMP_PHOTO_BYTES = 5 * 1024 * 1024;

export const ALLOWED_SLUMP_PHOTO_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const MIME_EXTENSION: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export function getUploadRootDir() {
  return path.isAbsolute(env.UPLOAD_DIR)
    ? env.UPLOAD_DIR
    : path.resolve(process.cwd(), env.UPLOAD_DIR);
}

export function getSamplingUploadDir(samplingId: string) {
  return path.join(getUploadRootDir(), 'concrete-samplings', samplingId);
}

export function resolveAttachmentExtension(mimeType: string) {
  return MIME_EXTENSION[mimeType] ?? '.bin';
}

export function buildAttachmentKindPath(kind: ConcreteSamplingAttachmentKind) {
  if (kind === ConcreteSamplingAttachmentKind.SLUMP) {
    return 'slump';
  }
  return kind;
}

export function resolveAttachmentAbsolutePath(
  samplingId: string,
  kind: ConcreteSamplingAttachmentKind,
  fileName: string,
) {
  return path.join(getSamplingUploadDir(samplingId), buildAttachmentKindPath(kind), fileName);
}
