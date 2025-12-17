'use client';

import { useState, useRef, KeyboardEvent } from 'react';
import { FileUpload } from './FileUpload';
import { AttachmentPreview } from './AttachmentPreview';
import { Attachment } from '@/lib/types/chatv2';

interface MessageInputProps {
  onSendMessage: (content: string, attachments?: Attachment[]) => void;
  disabled?: boolean;
  onCancel?: (() => void) | undefined;
}

export function MessageInput({
  onSendMessage,
  disabled,
  onCancel,
}: MessageInputProps) {
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if ((!input.trim() && attachments.length === 0) || disabled) return;

    onSendMessage(
      input.trim(),
      attachments.length > 0 ? attachments : undefined
    );
    setInput('');
    setAttachments([]);

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);

    // Auto-resize textarea
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  const handleFilesSelected = (newAttachments: Attachment[]) => {
    setAttachments((prev) => [...prev, ...newAttachments]);
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((att) => att.id !== id));
  };

  return (
    <div className='flex-1'>
      {/* Attachment previews */}
      {attachments.length > 0 && (
        <div className='flex flex-wrap gap-2 mb-2'>
          {attachments.map((attachment) => (
            <AttachmentPreview
              key={attachment.id}
              attachment={attachment}
              onRemove={() => removeAttachment(attachment.id)}
            />
          ))}
        </div>
      )}

      {/* Input area */}
      <div className='flex items-end gap-2'>
        <FileUpload
          onFilesSelected={handleFilesSelected}
          disabled={!!disabled}
        />

        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={
            attachments.length > 0
              ? 'Add a message (optional)...'
              : 'Type your message...'
          }
          className='flex-1 resize-none rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-black px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed max-h-32 overflow-y-auto'
          rows={1}
        />

        {onCancel && disabled ? (
          <button
            type='button'
            onClick={onCancel}
            className='px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium'
          >
            Cancel
          </button>
        ) : (
          <button
            type='button'
            onClick={handleSend}
            disabled={disabled || (!input.trim() && attachments.length === 0)}
            className='px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium'
          >
            Send
          </button>
        )}
      </div>
    </div>
  );
}
