'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FiCopy,
  FiEdit2,
  FiTrash2,
  FiRefreshCw,
  FiEye,
  FiCheck,
} from 'react-icons/fi';
import { Message } from '@/lib/types/chat';

interface MessageActionsProps {
  message: Message;
  onCopy: () => void;
  onEdit: (newContent: string) => void;
  onRetry: () => void;
  onDelete: () => void;
  onViewRaw: () => void;
  isUser: boolean;
}

export function MessageActions({
  onCopy,
  onRetry,
  onDelete,
  onViewRaw,
  isUser,
}: MessageActionsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 5 }}
      className='flex items-center gap-1 mt-2 pt-2 border-t border-gray-200 dark:border-gray-700'
    >
      {/* Copy button */}
      <button
        onClick={handleCopy}
        className='p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors group relative'
        title='Copy message'
      >
        {copied ? (
          <FiCheck size={14} className='text-green-600 dark:text-green-400' />
        ) : (
          <FiCopy size={14} />
        )}
        <span className='absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 text-xs bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none'>
          {copied ? 'Copied!' : 'Copy'}
        </span>
      </button>

      {/* Edit button */}
      <button
        onClick={() => {
          /* Will be handled by parent */
        }}
        className='p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors group relative'
        title='Edit message'
      >
        <FiEdit2 size={14} />
        <span className='absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 text-xs bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none'>
          Edit
        </span>
      </button>

      {/* Retry button (only for user messages) */}
      {isUser && (
        <button
          onClick={onRetry}
          className='p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors group relative'
          title='Retry request'
        >
          <FiRefreshCw size={14} />
          <span className='absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 text-xs bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none'>
            Retry
          </span>
        </button>
      )}

      {/* View raw content */}
      <button
        onClick={onViewRaw}
        className='p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors group relative'
        title='View raw content'
      >
        <FiEye size={14} />
        <span className='absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 text-xs bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none'>
          View raw
        </span>
      </button>

      {/* Delete button */}
      <button
        onClick={onDelete}
        className='p-1.5 rounded-md hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors group relative ml-auto'
        title='Delete message'
      >
        <FiTrash2 size={14} />
        <span className='absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 text-xs bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none'>
          Delete
        </span>
      </button>
    </motion.div>
  );
}
