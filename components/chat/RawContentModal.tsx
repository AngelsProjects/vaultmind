'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiCopy, FiCheck } from 'react-icons/fi';
import { useState } from 'react';

interface RawContentModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: string;
  title?: string;
}

export function RawContentModal({
  isOpen,
  onClose,
  content,
  title = 'Raw Content',
}: RawContentModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className='fixed inset-0 bg-black/50 backdrop-blur-sm z-50'
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className='fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-3xl md:max-h-[80vh] bg-white dark:bg-gray-900 rounded-lg shadow-2xl z-50 flex flex-col'
          >
            {/* Header */}
            <div className='flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800'>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-gray-100'>
                {title}
              </h3>
              <div className='flex items-center gap-2'>
                <button
                  onClick={handleCopy}
                  className='p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors'
                  title='Copy content'
                >
                  {copied ? (
                    <FiCheck
                      size={18}
                      className='text-green-600 dark:text-green-400'
                    />
                  ) : (
                    <FiCopy size={18} />
                  )}
                </button>
                <button
                  onClick={onClose}
                  className='p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors'
                  title='Close'
                >
                  <FiX size={18} />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className='flex-1 overflow-auto px-6 py-4'>
              <pre className='text-sm text-gray-900 dark:text-gray-100 whitespace-pre-wrap wrap-break-word font-mono bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700'>
                {content}
              </pre>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
