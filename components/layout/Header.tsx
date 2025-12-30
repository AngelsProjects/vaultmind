'use client';

import { motion } from 'framer-motion';
import { FiSun, FiMoon, FiSettings, FiUser } from 'react-icons/fi';
import { useTheme } from '@/lib/context/ThemeContext';
import { Profile } from '@/lib/types/profile';

interface HeaderProps {
  onOpenProfileManager: () => void;
  activeProfile: Profile | null;
}

export function Header({ onOpenProfileManager, activeProfile }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className='sticky top-0 z-30 border-b border-gray-200 dark:border-gray-800 bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg shadow-sm h-[72px] flex items-center'>
      <div className='max-w-7xl mx-auto px-4 w-full'>
        <div className='flex items-center justify-between'>
          {/* Logo and Title */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className='flex items-center gap-3'
          >
            <div className='w-8 h-8 bg-linear-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/30'>
              <span className='text-white font-bold text-sm'>V</span>
            </div>
            <div>
              <h1 className='text-lg font-bold text-gray-900 dark:text-gray-100'>
                Vaultmind
              </h1>
              <p className='text-xs text-gray-600 dark:text-gray-400 hidden sm:block'>
                Privacy-first AI workspace
              </p>
            </div>
          </motion.div>

          {/* Mobile Profile Indicator */}
          {activeProfile && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className='md:hidden flex items-center ml-1 gap-2 text-xs text-gray-600 dark:text-gray-400'
            >
              <FiUser size={12} />
              <span className='block truncate max-w-30'>
                {activeProfile.name}
              </span>
            </motion.div>
          )}

          {/* Profile and Controls */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className='flex items-center gap-2'
          >
            {/* Active Profile Indicator */}
            {activeProfile && (
              <div className='hidden md:flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg'>
                <FiUser
                  className='text-gray-500 dark:text-gray-400'
                  size={14}
                />
                <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                  {activeProfile.name}
                </span>
                {activeProfile.apiKey && (
                  <span className='ml-2 text-xs px-1.5 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded'>
                    Personal API
                  </span>
                )}
              </div>
            )}

            {/* Profile Manager Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onOpenProfileManager}
              className='p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors'
              title='Manage Profiles'
            >
              <FiSettings size={20} />
            </motion.button>

            {/* Theme Toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleTheme}
              className='p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors'
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              <motion.div
                initial={false}
                animate={{ rotate: theme === 'dark' ? 180 : 0 }}
                transition={{ duration: 0.3 }}
              >
                {theme === 'light' ? <FiMoon size={20} /> : <FiSun size={20} />}
              </motion.div>
            </motion.button>
          </motion.div>
        </div>
      </div>
    </header>
  );
}
