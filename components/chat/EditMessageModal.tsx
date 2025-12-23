'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiSave } from 'react-icons/fi';
import { Attachment } from '@/lib/types/chat';
import { AttachmentPreview } from './AttachmentPreview';
import { FileUpload } from './FileUpload';

interface EditMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (content: string, attachments: Attachment[], retry: boolean) => void;
  initialContent: string;
  initialAttachments: Attachment[];
  isUser: boolean;
}

export function EditMessageModal({
  isOpen,
  onClose,
  onSave,
  initialContent,
  initialAttachments,
  isUser,
}: EditMessageModalProps) {
  const [content, setContent] = useState(initialContent);
  const [attachments, setAttachments] =
    useState<Attachment[]>(initialAttachments);

  useEffect(() => {
    if (isOpen) {
      setContent(initialContent);
      setAttachments(initialAttachments);
    }
  }, [isOpen, initialContent, initialAttachments]);

  const handleSave = (retry: boolean) => {
    onSave(content, attachments, retry);
    onClose();
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((att) => att.id !== id));
  };

  const handleFilesSelected = (newAttachments: Attachment[]) => {
    setAttachments((prev) => [...prev, ...newAttachments]);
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
                Edit Message
              </h3>
              <button
                onClick={onClose}
                className='p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors'
                title='Close'
              >
                <FiX size={18} />
              </button>
            </div>

            {/* Content */}
            <div className='flex-1 overflow-auto px-6 py-4'>
              {/* Attachments */}
              {attachments.length > 0 && (
                <div className='mb-4'>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Attachments
                  </label>
                  <div className='flex flex-wrap gap-2'>
                    {attachments.map((attachment) => (
                      <AttachmentPreview
                        key={attachment.id}
                        attachment={attachment}
                        onRemove={() => removeAttachment(attachment.id)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Add files button (only for user messages) */}
              {isUser && (
                <div className='mb-4'>
                  <FileUpload onFilesSelected={handleFilesSelected} />
                </div>
              )}

              {/* Text content */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Content
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className='w-full min-h-[200px] px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y'
                  placeholder='Edit message content...'
                />
              </div>
            </div>

            {/* Footer */}
            <div className='flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-800'>
              <button
                onClick={onClose}
                className='px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors'
              >
                Cancel
              </button>

              {isUser ? (
                <>
                  <button
                    onClick={() => handleSave(false)}
                    className='px-4 py-2 text-sm font-medium text-white bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors flex items-center gap-2'
                  >
                    <FiSave size={16} />
                    Save Only
                  </button>
                  <button
                    onClick={() => handleSave(true)}
                    className='px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-2'
                  >
                    <FiSave size={16} />
                    Save & Retry
                  </button>
                </>
              ) : (
                <button
                  onClick={() => handleSave(false)}
                  className='px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-2'
                >
                  <FiSave size={16} />
                  Save Changes
                </button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
