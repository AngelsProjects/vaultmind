'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiCopy } from 'react-icons/fi';
import { Profile, DEFAULT_PROFILE } from '@/lib/types/profile';
import {
  loadProfiles,
  saveProfiles,
  createProfile,
  updateProfile,
  deleteProfile,
  getActiveProfile,
  setActiveProfileId,
} from '@/lib/utils/profile-storage';
import { ProfileForm } from './ProfileForm';

interface ProfileManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onProfileChange: (profile: Profile) => void;
}

export function ProfileManager({
  isOpen,
  onClose,
  onProfileChange,
}: ProfileManagerProps) {
  // Lazy initialization
  const [profiles, setProfiles] = useState<Profile[]>(() => loadProfiles());
  const [activeProfile, setActiveProfile] = useState<Profile | null>(() =>
    getActiveProfile(loadProfiles())
  );
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateProfile = () => {
    const newProfile = createProfile(DEFAULT_PROFILE);
    setEditingProfile(newProfile);
    setIsCreating(true);
  };

  const handleDuplicateProfile = (profile: Profile) => {
    const duplicated = createProfile({
      ...profile,
      name: `${profile.name} (Copy)`,
    });
    setEditingProfile(duplicated);
    setIsCreating(true);
  };

  const handleSaveProfile = (extraProfileData?: Partial<Profile>) => {
    if (!editingProfile) return;

    const newEditingProfile = { ...editingProfile, ...extraProfileData };

    let updatedProfiles: Profile[];
    if (isCreating) {
      updatedProfiles = [...profiles, newEditingProfile];
    } else {
      updatedProfiles = updateProfile(
        profiles,
        newEditingProfile.id,
        newEditingProfile
      );
    }

    setProfiles(updatedProfiles);
    saveProfiles(updatedProfiles);
    setEditingProfile(null);
    setIsCreating(false);
  };

  const handleDeleteProfile = (id: string) => {
    if (profiles.length === 1) {
      alert('Cannot delete the last profile');
      return;
    }

    if (!confirm('Are you sure you want to delete this profile?')) {
      return;
    }

    const updatedProfiles = deleteProfile(profiles, id);
    setProfiles(updatedProfiles);
    saveProfiles(updatedProfiles);

    if (activeProfile?.id === id) {
      const newActive = updatedProfiles[0]!;
      setActiveProfile(newActive);
      setActiveProfileId(newActive.id);
      onProfileChange(newActive);
    }
  };

  const handleSelectProfile = (profile: Profile) => {
    setActiveProfile(profile);
    setActiveProfileId(profile.id);
    onProfileChange(profile);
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
            className='fixed inset-0 bg-black/50 backdrop-blur-sm z-40'
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className='fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-4xl md:max-h-[90vh] bg-white dark:bg-gray-900 rounded-xl shadow-2xl z-50 flex flex-col overflow-hidden'
          >
            {/* Header */}
            <div className='px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between'>
              <h2 className='text-xl font-bold text-gray-900 dark:text-gray-100'>
                {editingProfile ? 'Edit Profile' : 'Manage Profiles'}
              </h2>
              <button
                onClick={onClose}
                className='p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors'
              >
                <FiX size={20} />
              </button>
            </div>

            {/* Content */}
            <div className='flex-1 overflow-y-auto p-6'>
              {editingProfile ? (
                <ProfileForm
                  profile={editingProfile}
                  onChange={(updates) =>
                    setEditingProfile({ ...editingProfile, ...updates })
                  }
                  onSave={handleSaveProfile}
                  onCancel={() => {
                    setEditingProfile(null);
                    setIsCreating(false);
                  }}
                />
              ) : (
                <>
                  {/* Create Button */}
                  <button
                    onClick={handleCreateProfile}
                    className='w-full mb-6 px-4 py-3 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:border-blue-500 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all flex items-center justify-center gap-2'
                  >
                    <FiPlus />
                    <span>Create New Profile</span>
                  </button>

                  {/* Profile List */}
                  <div className='space-y-3'>
                    {profiles.map((profile) => (
                      <motion.div
                        key={profile.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          activeProfile?.id === profile.id
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }`}
                        onClick={() => handleSelectProfile(profile)}
                      >
                        <div className='flex items-start justify-between'>
                          <div className='flex-1 min-w-0'>
                            <h3 className='font-semibold text-gray-900 dark:text-gray-100 mb-1'>
                              {profile.name}
                            </h3>
                            <div className='flex flex-wrap gap-2 text-xs text-gray-600 dark:text-gray-400'>
                              <span className='px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded'>
                                {profile.model}
                              </span>
                              <span className='px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded'>
                                Temp: {profile.temperature}
                              </span>
                              <span className='px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded'>
                                Memory: {profile.chatMemory}
                              </span>
                              {profile.enableReasoning && (
                                <span className='px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded'>
                                  Reasoning: {profile.reasoningEffort}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className='flex items-center gap-2 ml-4'>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDuplicateProfile(profile);
                              }}
                              className='p-2 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors'
                              title='Duplicate profile'
                            >
                              <FiCopy size={16} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingProfile(profile);
                                setIsCreating(false);
                              }}
                              className='p-2 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors'
                              title='Edit profile'
                            >
                              <FiEdit2 size={16} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteProfile(profile.id);
                              }}
                              className='p-2 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors'
                              title='Delete profile'
                              disabled={profiles.length === 1}
                            >
                              <FiTrash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
