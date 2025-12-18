'use client';

import { Attachment } from '@/lib/types/chatv2';
import {
  attachmentToDataURL,
  formatFileSize,
  isImageType,
} from '@/lib/utils/file-upload';

interface AttachmentPreviewProps {
  attachment: Attachment;
  onRemove?: () => void;
}

export function AttachmentPreview({
  attachment,
  onRemove,
}: AttachmentPreviewProps) {
  const isImage = isImageType(attachment.type);
  const dataURL = isImage ? attachmentToDataURL(attachment) : null;

  return (
    <div className='relative inline-flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg'>
      {isImage && dataURL ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={dataURL}
          alt={attachment.name}
          className='w-16 h-16 object-cover rounded'
        />
      ) : (
        <div className='w-16 h-16 flex items-center justify-center bg-gray-200 dark:bg-gray-700 rounded'>
          <svg
            className='w-8 h-8 text-gray-500'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z'
            />
          </svg>
        </div>
      )}

      <div className='flex-1 min-w-0'>
        <p className='text-sm font-medium truncate text-gray-900 dark:text-gray-100'>
          {attachment.name}
        </p>
        <p className='text-xs text-gray-500 dark:text-gray-400'>
          {formatFileSize(attachment.size)}
        </p>
      </div>

      {onRemove && (
        <button
          type='button'
          onClick={onRemove}
          className='text-gray-500 hover:text-red-600 dark:hover:text-red-400'
          aria-label='Remove attachment'
        >
          <svg className='w-4 h-4' fill='currentColor' viewBox='0 0 20 20'>
            <path
              fillRule='evenodd'
              d='M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z'
              clipRule='evenodd'
            />
          </svg>
        </button>
      )}
    </div>
  );
}
