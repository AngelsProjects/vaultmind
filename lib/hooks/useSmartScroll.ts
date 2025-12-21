import { useRef, useEffect, useCallback, useState } from 'react';

interface UseSmartScrollOptions {
  threshold?: number; // How close to bottom is considered "at bottom"
  smooth?: boolean;
}

export function useSmartScroll(
  messages: any[],
  isLoading: boolean,
  options: UseSmartScrollOptions = {}
) {
  const { threshold = 150, smooth = true } = options;

  const containerRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);
  const userScrolledRef = useRef(false);
  const lastScrollTopRef = useRef(0);

  // Check if user is at bottom
  const checkIfAtBottom = useCallback(() => {
    const container = containerRef.current;
    if (!container) return false;

    const { scrollTop, scrollHeight, clientHeight } = container;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;

    return distanceFromBottom < threshold;
  }, [threshold]);

  // Update isAtBottom state
  const updateScrollState = useCallback(() => {
    const atBottom = checkIfAtBottom();
    setIsAtBottom(atBottom);

    // If user scrolled back to bottom, resume auto-scroll
    if (atBottom) {
      setShouldAutoScroll(true);
      userScrolledRef.current = false;
    }
  }, [checkIfAtBottom]);

  // Handle manual scroll by user
  const handleScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const currentScrollTop = container.scrollTop;
    const scrollingDown = currentScrollTop > lastScrollTopRef.current;

    // If user scrolled up manually, disable auto-scroll
    if (!scrollingDown && !userScrolledRef.current) {
      userScrolledRef.current = true;
      setShouldAutoScroll(false);
    }

    lastScrollTopRef.current = currentScrollTop;
    updateScrollState();
  }, [updateScrollState]);

  // Scroll to bottom function
  const scrollToBottom = useCallback(
    (force: boolean = false) => {
      const container = containerRef.current;
      if (!container) return;

      // Only auto-scroll if should auto-scroll or forced
      if (!shouldAutoScroll && !force) return;

      const scrollOptions: ScrollToOptions = {
        top: container.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto',
      };

      container.scrollTo(scrollOptions);
    },
    [shouldAutoScroll, smooth]
  );

  // Force scroll to bottom and resume auto-scroll
  const forceScrollToBottom = useCallback(() => {
    setShouldAutoScroll(true);
    userScrolledRef.current = false;
    scrollToBottom(true);
  }, [scrollToBottom]);

  // Auto-scroll when messages change (only if at bottom)
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    if (shouldAutoScroll) {
      // Small delay to ensure DOM has updated
      timeoutId = setTimeout(() => {
        scrollToBottom();
      }, 10);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [messages, isLoading, shouldAutoScroll, scrollToBottom]);

  return {
    containerRef,
    isAtBottom,
    shouldAutoScroll,
    scrollToBottom: forceScrollToBottom,
    handleScroll,
  };
}
