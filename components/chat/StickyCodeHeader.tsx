'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { FiCheck, FiCopy, FiMinimize2, FiMaximize2 } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

interface StickyCodeHeaderProps {
  language: string;
  lineCount: number;
  isExpanded: boolean;
  isLongCode: boolean;
  copied: boolean;
  isVisible: boolean;
  onCopy: () => void;
  onToggleExpand: () => void;
}

export function StickyCodeHeader({
  language,
  lineCount,
  isExpanded,
  isLongCode,
  copied,
  isVisible,
  onCopy,
  onToggleExpand,
}: StickyCodeHeaderProps) {
  // Use lazy initializer to check if we're on client
  const [isBrowser] = useState(() => typeof window !== 'undefined');

  // Don't render portal on server
  if (!isBrowser) return null;

  return createPortal(
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.15 }}
          className='fixed left-0 right-0 z-50 mx-auto max-w-7xl px-4'
          style={{ top: '72px' }}
        >
          <div className='flex items-center justify-between px-4 py-2.5 bg-gray-100/98 dark:bg-gray-800/98 border border-gray-300 dark:border-gray-700 backdrop-blur-xl shadow-2xl rounded-lg'>
            <div className='flex items-center gap-3'>
              {/* Language Badge */}
              <span className='px-2 py-0.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-semibold uppercase tracking-wide rounded'>
                {language}
              </span>

              {/* Line Count */}
              <span className='text-xs text-gray-500 dark:text-gray-500'>
                {lineCount} {lineCount === 1 ? 'line' : 'lines'}
              </span>

              {/* Scrolling Indicator */}
              <span className='flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400'>
                <motion.span
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className='w-1.5 h-1.5 bg-blue-600 dark:bg-blue-400 rounded-full'
                />
                Scrolling through code
              </span>
            </div>

            <div className='flex items-center gap-2'>
              {/* Expand/Collapse Button */}
              {isLongCode && (
                <button
                  onClick={onToggleExpand}
                  className='flex items-center gap-1.5 px-2.5 py-1 text-xs text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded transition-colors'
                  title={isExpanded ? 'Collapse' : 'Expand'}
                >
                  {isExpanded ? (
                    <>
                      <FiMinimize2 size={12} />
                      <span>Collapse</span>
                    </>
                  ) : (
                    <>
                      <FiMaximize2 size={12} />
                      <span>Expand</span>
                    </>
                  )}
                </button>
              )}

              {/* Copy Button */}
              <button
                onClick={onCopy}
                className={`flex items-center gap-1.5 px-2.5 py-1 text-xs transition-all rounded ${
                  copied
                    ? 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30'
                    : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
                title='Copy code'
              >
                {copied ? (
                  <>
                    <FiCheck size={12} />
                    <span className='font-medium'>Copied!</span>
                  </>
                ) : (
                  <>
                    <FiCopy size={12} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
