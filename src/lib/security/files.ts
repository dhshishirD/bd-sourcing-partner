export const RFQ_MAX_FILES = 5;
export const RFQ_MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_RFQ_MIME_TYPES = new Set<string>([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]);

export const ALLOWED_RFQ_EXTENSIONS = new Set<string>([
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.docx',
  '.xlsx',
]);

export function sanitizeFileName(rawName: string): string {
  const trimmed = rawName.trim();
  const base = trimmed.replace(/^.*[\\/]/, '');
  const clean = base.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/_+/g, '_');
  return clean.slice(0, 120) || 'attachment';
}

export function getExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  if (idx === -1) return '';
  return filename.slice(idx).toLowerCase();
}

export function validateRfqFiles(files: File[]): { valid: true } | { valid: false; error: string } {
  if (files.length > RFQ_MAX_FILES) {
    return { valid: false, error: `You may upload at most ${RFQ_MAX_FILES} reference files.` };
  }

  for (const file of files) {
    if (file.size === 0) {
      return { valid: false, error: `File "${file.name}" is empty.` };
    }
    if (file.size > RFQ_MAX_FILE_SIZE_BYTES) {
      return {
        valid: false,
        error: `File "${file.name}" exceeds the 10 MB size limit.`,
      };
    }

    const ext = getExtension(file.name);
    if (!ALLOWED_RFQ_EXTENSIONS.has(ext) || !ALLOWED_RFQ_MIME_TYPES.has(file.type)) {
      return {
        valid: false,
        error: `File "${file.name}" is not a supported format. Allowed: PDF, JPG, PNG, WebP, DOCX, XLSX.`,
      };
    }
  }

  return { valid: true };
}
