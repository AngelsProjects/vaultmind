'use client';

import { useState } from 'react';

export function FileUploadWarning() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className='mx-4 mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg'>
      <div className='flex items-start gap-3'>
        <svg
          className='w-5 h-5 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5'
          fill='currentColor'
          viewBox='0 0 20 20'
        >
          <path
            fillRule='evenodd'
            d='M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z'
            clipRule='evenodd'
          />
        </svg>
        <div className='flex-1'>
          <h3 className='text-sm font-medium text-yellow-800 dark:text-yellow-200'>
            File Upload Privacy Notice
          </h3>
          <div className='mt-2 text-sm text-yellow-700 dark:text-yellow-300'>
            <ul className='list-disc list-inside space-y-1'>
              <li>Files are sent directly to the AI provider (not stored)</li>
              <li>Do not upload files containing sensitive data or secrets</li>
              <li>Images may contain EXIF metadata (location, camera info)</li>
              <li>All files are processed in memory only</li>
            </ul>
          </div>
          <button
            onClick={() => setDismissed(true)}
            className='mt-3 text-sm font-medium text-yellow-800 dark:text-yellow-200 hover:underline cursor-pointer'
          >
            Dismiss for this session
          </button>
        </div>
      </div>
    </div>
  );
}
