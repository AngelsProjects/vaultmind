'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowDown } from 'react-icons/fi';

interface ScrollToBottomButtonProps {
  visible: boolean;
  onClick: () => void;
  unreadCount?: number;
}

export function ScrollToBottomButton({
  visible,
  onClick,
  unreadCount = 0,
}: ScrollToBottomButtonProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.8 }}
          transition={{ duration: 0.2 }}
          className='fixed bottom-24 right-8 z-30'
        >
          <button
            onClick={onClick}
            className='group relative flex items-center justify-center w-12 h-12 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110'
            title='Scroll to bottom'
          >
            {/* Unread indicator */}
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className='absolute -top-1 -right-1 flex items-center justify-center min-w-[20px] h-5 px-1.5 bg-red-500 text-white text-xs font-bold rounded-full border-2 border-white dark:border-gray-900'
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </motion.span>
            )}

            {/* Arrow icon */}
            <FiArrowDown
              size={20}
              className='group-hover:translate-y-0.5 transition-transform'
            />

            {/* Pulse animation */}
            <span className='absolute inset-0 rounded-full bg-blue-600 dark:bg-blue-500 animate-ping opacity-20' />
          </button>

          {/* Tooltip */}
          <div className='absolute bottom-full right-0 mb-2 px-3 py-1.5 bg-gray-900 dark:bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap'>
            Scroll to bottom
            <div className='absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900 dark:border-t-gray-800' />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
