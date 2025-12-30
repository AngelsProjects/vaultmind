'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { Header } from '@/components/layout/Header';
import { ProfileManager } from '@/components/profile/ProfileManager';
import { Profile } from '@/lib/types/profile';
import { loadProfiles, getActiveProfile } from '@/lib/utils/profile-storage';

export default function Home() {
  const [isProfileManagerOpen, setIsProfileManagerOpen] = useState(false);

  // Always start with null to match server render
  const [activeProfile, setActiveProfile] = useState<Profile | null>(null);

  // Load profile on client mount only
  useEffect(() => {
    // Loading from localStorage must happen on client side only
    // This prevents hydration mismatch since server doesn't have localStorage
    const profiles = loadProfiles();
    const active = getActiveProfile(profiles);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveProfile(active);
  }, []);

  // Show loading state until profile is loaded
  if (!activeProfile) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-white dark:bg-gray-900'>
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className='text-center'
        >
          <div className='w-16 h-16 bg-linear-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4'>
            <span className='text-white font-bold text-2xl'>V</span>
          </div>
          <div className='flex items-center gap-2 text-gray-600 dark:text-gray-400'>
            <div className='w-2 h-2 bg-current rounded-full animate-bounce' />
            <div className='w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:0.2s]' />
            <div className='w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:0.4s]' />
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <main className='flex flex-col h-screen bg-linear-to-b from-gray-50 to-white dark:from-gray-900 dark:to-black overflow-hidden'>
      {/* Sticky Header */}
      <Header
        onOpenProfileManager={() => setIsProfileManagerOpen(true)}
        activeProfile={activeProfile}
      />

      {/* Scrollable Chat Area */}
      <div className='flex-1 flex flex-col overflow-hidden'>
        <ChatInterface
          activeProfile={activeProfile}
          onOpenProfileManager={() => setIsProfileManagerOpen(true)}
        />
      </div>

      {/* Sticky Footer */}
      <motion.footer
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className='sticky bottom-0 z-20 border-t border-gray-200 dark:border-gray-800 bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg shadow-lg'
      >
        <div className='max-w-7xl mx-auto px-4 py-3'>
          <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-gray-500 dark:text-gray-500'>
            <motion.p
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className='flex items-center gap-2'
            >
              <span className='text-lg'>🔒</span>
              All conversations are memory-only and never persisted.
            </motion.p>
            <motion.p
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className='flex items-center gap-2'
            >
              <span className='text-lg'>⚡</span>
              Powered by OpenRouter
            </motion.p>
          </div>
        </div>
      </motion.footer>

      <ProfileManager
        isOpen={isProfileManagerOpen}
        onClose={() => setIsProfileManagerOpen(false)}
        onProfileChange={(profile) => {
          setActiveProfile(profile);
          setIsProfileManagerOpen(false);
        }}
      />
    </main>
  );
}
