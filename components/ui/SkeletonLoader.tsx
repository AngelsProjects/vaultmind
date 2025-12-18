'use client';

import { motion } from 'framer-motion';

export function MessageSkeleton() {
  return (
    <div className='space-y-6 px-4 py-6'>
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`max-w-[80%] rounded-lg px-4 py-3 ${
              i % 2 === 0 ? 'bg-blue-600/20' : 'bg-gray-100 dark:bg-gray-800'
            }`}
          >
            <div className='space-y-2'>
              <div className='h-4 bg-gray-300 dark:bg-gray-600 rounded animate-pulse w-48' />
              <div className='h-4 bg-gray-300 dark:bg-gray-600 rounded animate-pulse w-32' />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className='space-y-3'>
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className='p-4 rounded-lg border-2 border-gray-200 dark:border-gray-700'
        >
          <div className='space-y-3'>
            <div className='h-5 bg-gray-300 dark:bg-gray-600 rounded animate-pulse w-40' />
            <div className='flex gap-2'>
              <div className='h-6 bg-gray-300 dark:bg-gray-600 rounded animate-pulse w-32' />
              <div className='h-6 bg-gray-300 dark:bg-gray-600 rounded animate-pulse w-24' />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
