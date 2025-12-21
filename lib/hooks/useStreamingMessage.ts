import { useRef, useCallback } from 'react';
import { Message } from '@/lib/types/chat';
export function useStreamingMessage() {
  const streamingContentRef = useRef<string>('');
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const frameRef = useRef<number | null>(null);

  const updateMessage = useCallback(
    (
      setMessages: React.Dispatch<React.SetStateAction<Message[]>>,
      content: string
    ) => {
      // Cancel any pending updates
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }

      // Update immediately using requestAnimationFrame for smooth rendering
      frameRef.current = requestAnimationFrame(() => {
        setMessages((prev) => {
          const updated = [...prev];
          const lastMessage = updated[updated.length - 1];
          if (lastMessage && lastMessage.role === 'assistant') {
            lastMessage.content = content;
          }
          return updated;
        });
      });
    },
    []
  );

  const debouncedUpdate = useCallback(
    (
      setMessages: React.Dispatch<React.SetStateAction<Message[]>>,
      content: string,
      immediate: boolean = false
    ) => {
      streamingContentRef.current = content;

      if (immediate) {
        updateMessage(setMessages, content);
        return;
      }

      // Debounce updates to max 60fps (16ms)
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }

      updateTimeoutRef.current = setTimeout(() => {
        updateMessage(setMessages, streamingContentRef.current);
      }, 16); // ~60fps
    },
    [updateMessage]
  );

  const cleanup = useCallback(() => {
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current);
    }
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
    }
  }, []);

  return { debouncedUpdate, cleanup };
}
