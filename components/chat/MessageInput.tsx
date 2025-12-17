'use client';

import { useState, useRef, KeyboardEvent } from 'react';
import { Button } from '@/components/ui/Button';

interface MessageInputProps {
  onSendMessage: (content: string) => void;
  disabled?: boolean;
  onCancel?: (() => void) | undefined;
}

export function MessageInput({
  onSendMessage,
  disabled = false,
  onCancel,
}: MessageInputProps) {
  const [content, setContent] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = () => {
    if (!content.trim() || disabled) return;

    onSendMessage(content);
    setContent('');

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Submit on Cmd+Enter or Ctrl+Enter
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);

    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
  };

  return (
    <div className='flex-1 flex gap-2'>
      <textarea
        ref={textareaRef}
        value={content}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder='Type your message... (⌘/Ctrl + Enter to send)'
        className='flex-1 resize-none rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed'
        rows={1}
        style={{ minHeight: '44px', maxHeight: '200px' }}
      />

      {onCancel !== undefined ? (
        <Button
          onClick={onCancel}
          variant='danger'
          disabled={!disabled}
          size='md'
        >
          Cancel
        </Button>
      ) : (
        <Button
          onClick={handleSubmit}
          disabled={disabled || !content.trim()}
          variant='primary'
          size='md'
        >
          Send
        </Button>
      )}
    </div>
  );
}
