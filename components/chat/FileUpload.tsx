'use client';

import { useRef, useState } from 'react';
import { processFile, ALLOWED_MIME_TYPES } from '@/lib/utils/file-upload';
import { Attachment } from '@/lib/types/chatv2';

interface FileUploadProps {
  onFilesSelected: (attachments: Attachment[]) => void;
  disabled?: boolean;
}

export function FileUpload({ onFilesSelected, disabled }: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsProcessing(true);
    setError(null);

    try {
      const attachments = await Promise.all(
        files.map((file) => processFile(file))
      );
      onFilesSelected(attachments);

      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process files');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div>
      <input
        ref={fileInputRef}
        type='file'
        multiple
        accept={ALLOWED_MIME_TYPES.join(',')}
        onChange={handleFileChange}
        disabled={disabled || isProcessing}
        className='hidden'
        aria-label='Upload files'
      />

      <button
        type='button'
        onClick={handleClick}
        disabled={disabled || isProcessing}
        className='p-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 disabled:opacity-50 disabled:cursor-not-allowed'
        title='Attach files or images'
      >
        {isProcessing ? (
          <span className='text-sm'>Processing...</span>
        ) : (
          <svg
            className='w-5 h-5'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13'
            />
          </svg>
        )}
      </button>

      {error && (
        <p className='text-xs text-red-600 dark:text-red-400 mt-1'>{error}</p>
      )}
    </div>
  );
}
