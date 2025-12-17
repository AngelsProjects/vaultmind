import { Attachment, AttachmentType } from '../types/chatv2';

/**
 * File size limits (in bytes)
 */
export const FILE_SIZE_LIMITS = {
  image: 5 * 1024 * 1024, // 5MB for images
  text: 1 * 1024 * 1024, // 1MB for text files
} as const;

/**
 * Allowed MIME types
 */
export const ALLOWED_MIME_TYPES: AttachmentType[] = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'text/plain',
  'text/markdown',
  'application/json',
  'text/csv',
];

/**
 * Check if file type is allowed
 */
export function isAllowedFileType(type: string): type is AttachmentType {
  return ALLOWED_MIME_TYPES.includes(type as AttachmentType);
}

/**
 * Check if file is an image
 */
export function isImageType(type: AttachmentType): boolean {
  return type.startsWith('image/');
}

/**
 * Get file size limit for type
 */
export function getFileSizeLimit(type: AttachmentType): number {
  return isImageType(type) ? FILE_SIZE_LIMITS.image : FILE_SIZE_LIMITS.text;
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Convert File to base64
 */
export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data URL prefix (data:image/png;base64,...)
      const base64 = result.split(',')[1];
      if (!base64) {
        reject(new Error('Failed to convert file to base64'));
        return;
      }
      resolve(base64);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/**
 * Read text file content
 */
export async function readTextFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

/**
 * Validate and convert File to Attachment
 */
export async function processFile(file: File): Promise<Attachment> {
  // Check file type
  if (!isAllowedFileType(file.type)) {
    throw new Error(
      `File type ${file.type} not allowed. Supported: ${ALLOWED_MIME_TYPES.join(
        ', '
      )}`
    );
  }

  // Check file size
  const sizeLimit = getFileSizeLimit(file.type as AttachmentType);
  if (file.size > sizeLimit) {
    throw new Error(
      `File too large. Maximum size: ${formatFileSize(sizeLimit)}`
    );
  }

  // Convert to base64
  const data = await fileToBase64(file);

  return {
    id: crypto.randomUUID(),
    name: file.name,
    type: file.type as AttachmentType,
    size: file.size,
    data,
  };
}

/**
 * Create data URL from attachment
 */
export function attachmentToDataURL(attachment: Attachment): string {
  return `data:${attachment.type};base64,${attachment.data}`;
}
