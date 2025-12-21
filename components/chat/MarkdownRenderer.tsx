'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import {
  oneDark,
  oneLight,
} from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useState, useRef, useEffect, useCallback, memo } from 'react';
import { FiCheck, FiCopy, FiMaximize2, FiMinimize2 } from 'react-icons/fi';
import { useTheme } from '@/lib/context/ThemeContext';
import { StickyCodeHeader } from './StickyCodeHeader';
import type { Components } from 'react-markdown';

interface MarkdownRendererProps {
  content: string;
  className?: string;
  isUser?: boolean;
}

export const MarkdownRenderer = memo(function MarkdownRenderer({
  content,
  className = '',
  isUser = false,
}: MarkdownRendererProps) {
  const { theme } = useTheme();

  const components: Components = {
    // Code blocks with syntax highlighting and copy button
    code(props) {
      const { className, children, ...rest } = props;
      // Explicitly check for inline prop
      const inline = 'inline' in props ? props.inline : false;

      const match = /language-(\w+)/.exec(className || '');
      const language = match ? match[1] : '';
      const code = String(children).replace(/\n$/, '');

      return !inline && language ? (
        <CodeBlock code={code} language={language} theme={theme} />
      ) : (
        <code
          className='px-1.5 py-0.5 mx-0.5 bg-gray-100 dark:bg-gray-800 text-pink-600 dark:text-pink-400 rounded text-[0.875em] font-mono border border-gray-200 dark:border-gray-700'
          {...rest}
        >
          {children}
        </code>
      );
    },

    // Headings with proper hierarchy
    h1({ children }) {
      return (
        <h1
          className={`text-3xl font-bold mt-6 mb-4 ${
            isUser && 'text-gray-900'
          } dark:text-gray-100 border-b border-gray-200 dark:border-gray-800 pb-2`}
        >
          {children}
        </h1>
      );
    },
    h2({ children }) {
      return (
        <h2
          className={`text-2xl font-bold mt-5 mb-3 ${
            isUser && 'text-gray-900'
          } dark:text-gray-100`}
        >
          {children}
        </h2>
      );
    },
    h3({ children }) {
      return (
        <h3
          className={`text-xl font-semibold mt-4 mb-2 ${
            isUser && 'text-gray-900'
          } dark:text-gray-100`}
        >
          {children}
        </h3>
      );
    },
    h4({ children }) {
      return (
        <h4
          className={`text-lg font-semibold mt-3 mb-2 ${
            isUser && 'text-gray-900'
          } dark:text-gray-100`}
        >
          {children}
        </h4>
      );
    },
    h5({ children }) {
      return (
        <h5
          className={`text-base font-semibold mt-2 mb-1 ${
            isUser && 'text-gray-900'
          } dark:text-gray-100`}
        >
          {children}
        </h5>
      );
    },
    h6({ children }) {
      return (
        <h6
          className={`text-sm font-semibold mt-2 mb-1 ${
            isUser && 'text-gray-700'
          } dark:text-gray-300`}
        >
          {children}
        </h6>
      );
    },

    // Paragraphs with proper spacing
    p({ children }) {
      return (
        <p
          className={`mb-4 leading-7 ${
            isUser && 'text-gray-800'
          } dark:text-gray-200 last:mb-0`}
        >
          {children}
        </p>
      );
    },

    // Lists with better styling
    ul({ children }) {
      return (
        <ul className='mb-4 ml-6 space-y-2 list-disc marker:text-blue-500 dark:marker:text-blue-400'>
          {children}
        </ul>
      );
    },
    ol({ children }) {
      return (
        <ol className='mb-4 ml-6 space-y-2 list-decimal marker:text-blue-500 dark:marker:text-blue-400 marker:font-semibold'>
          {children}
        </ol>
      );
    },
    li({ children }) {
      return (
        <li
          className={`leading-7 ${
            isUser && 'text-gray-800'
          } dark:text-gray-200 pl-2`}
        >
          {children}
        </li>
      );
    },

    // Blockquotes with elegant styling
    blockquote({ children }) {
      return (
        <blockquote className='border-l-4 border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/20 pl-4 pr-4 py-3 my-4 italic text-gray-700 dark:text-gray-300 rounded-r'>
          {children}
        </blockquote>
      );
    },

    // Tables with proper formatting
    table({ children }) {
      return (
        <div className='my-4 overflow-x-auto'>
          <table className='min-w-full divide-y divide-gray-300 dark:divide-gray-700 border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden'>
            {children}
          </table>
        </div>
      );
    },
    thead({ children }) {
      return <thead className='bg-gray-100 dark:bg-gray-800'>{children}</thead>;
    },
    tbody({ children }) {
      return (
        <tbody className='divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-900'>
          {children}
        </tbody>
      );
    },
    tr({ children }) {
      return (
        <tr className='hover:bg-gray-50 dark:hover:bg-gray-800/50'>
          {children}
        </tr>
      );
    },
    th({ children }) {
      return (
        <th className='px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-100'>
          {children}
        </th>
      );
    },
    td({ children }) {
      return (
        <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
          {children}
        </td>
      );
    },

    // Links with proper styling
    a({ href, children }) {
      return (
        <a
          href={href}
          target='_blank'
          rel='noopener noreferrer'
          className='text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline underline-offset-2 decoration-blue-600/30 hover:decoration-blue-600 dark:decoration-blue-400/30 dark:hover:decoration-blue-400 transition-colors font-medium'
        >
          {children}
        </a>
      );
    },

    // Horizontal rules
    hr() {
      return <hr className='my-6 border-gray-300 dark:border-gray-700' />;
    },

    // Strong/Bold text
    strong({ children }) {
      return (
        <strong className='font-bold text-gray-900 dark:text-gray-100'>
          {children}
        </strong>
      );
    },

    // Emphasis/Italic text
    em({ children }) {
      return (
        <em className='italic text-gray-800 dark:text-gray-200'>{children}</em>
      );
    },

    // Strikethrough
    del({ children }) {
      return (
        <del className='line-through text-gray-500 dark:text-gray-500'>
          {children}
        </del>
      );
    },
  };

  return (
    <div className={`markdown-content ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
});

const CodeBlock = memo(function CodeBlock({
  code,
  language,
  theme,
}: {
  code: string;
  language: string;
  theme: 'light' | 'dark';
}) {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showStickyHeader, setShowStickyHeader] = useState(false);

  const codeBlockRef = useRef<HTMLDivElement>(null);
  const staticHeaderRef = useRef<HTMLDivElement>(null);
  const scrollCheckTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialMountRef = useRef(true);

  // Count lines to determine if code is long
  const lineCount = code.split('\n').length;
  const isLongCode = lineCount > 15;

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [code]);

  const checkStickyHeaderVisibility = useCallback(() => {
    // Don't show sticky header if not expanded
    if (!codeBlockRef.current || !staticHeaderRef.current || !isExpanded) {
      return false;
    }

    const codeBlock = codeBlockRef.current;
    const staticHeader = staticHeaderRef.current;

    const codeBlockRect = codeBlock.getBoundingClientRect();
    const staticHeaderRect = staticHeader.getBoundingClientRect();

    const headerOffset = 72;
    const threshold = headerOffset + 10;

    const codeBlockInView =
      codeBlockRect.top < window.innerHeight &&
      codeBlockRect.bottom > threshold;
    const staticHeaderScrolledPast = staticHeaderRect.top < threshold;
    const codeBlockNotPast = codeBlockRect.bottom > threshold + 100;

    return codeBlockInView && staticHeaderScrolledPast && codeBlockNotPast;
  }, [isExpanded]);

  // Throttled scroll handler
  const handleScroll = useCallback(() => {
    if (scrollCheckTimeoutRef.current) {
      return; // Skip if already scheduled
    }

    scrollCheckTimeoutRef.current = setTimeout(() => {
      const shouldShow = checkStickyHeaderVisibility();
      setShowStickyHeader(shouldShow);
      scrollCheckTimeoutRef.current = null;
    }, 50); // Throttle to 20fps
  }, [checkStickyHeaderVisibility]);

  const handleToggleExpand = useCallback(() => {
    setIsExpanded((prev) => {
      const newValue = !prev;
      // Reset sticky header when collapsing
      if (!newValue) {
        setShowStickyHeader(false);
      }
      return newValue;
    });
  }, []);

  useEffect(() => {
    // Reset sticky header when collapsing (without effect)
    if (!isExpanded) {
      return;
    }

    const messageList = document.querySelector('[data-message-list]');
    if (!messageList) return;

    // Skip initial check to avoid setState in effect
    if (!isInitialMountRef.current) {
      // Use setTimeout to defer setState
      const timeoutId = setTimeout(() => {
        const shouldShow = checkStickyHeaderVisibility();
        setShowStickyHeader(shouldShow);
      }, 0);

      return () => clearTimeout(timeoutId);
    }

    isInitialMountRef.current = false;

    messageList.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    return () => {
      messageList.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);

      if (scrollCheckTimeoutRef.current) {
        clearTimeout(scrollCheckTimeoutRef.current);
      }
    };
  }, [isExpanded, handleScroll, checkStickyHeaderVisibility]);

  const maxHeight = isExpanded ? 'none' : isLongCode ? '500px' : 'none';

  return (
    <>
      <StickyCodeHeader
        language={language}
        lineCount={lineCount}
        isExpanded={isExpanded}
        isLongCode={isLongCode}
        copied={copied}
        isVisible={showStickyHeader}
        onCopy={handleCopy}
        onToggleExpand={handleToggleExpand}
      />

      <div
        ref={codeBlockRef}
        className='my-4 rounded-lg border border-gray-300 dark:border-gray-700 overflow-hidden bg-gray-50 dark:bg-gray-900 shadow-lg'
      >
        <div
          ref={staticHeaderRef}
          className='flex items-center justify-between px-4 py-2.5 bg-gray-100 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-700'
        >
          <div className='flex items-center gap-3'>
            <span className='px-2 py-0.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-semibold uppercase tracking-wide rounded'>
              {language}
            </span>
            <span className='text-xs text-gray-500 dark:text-gray-500'>
              {lineCount} {lineCount === 1 ? 'line' : 'lines'}
            </span>
            {isExpanded && (
              <span className='text-xs text-green-600 dark:text-green-400'>
                • Expanded
              </span>
            )}
          </div>

          <div className='flex items-center gap-2'>
            {isLongCode && (
              <button
                onClick={handleToggleExpand}
                className='flex items-center gap-1.5 px-2.5 py-1 text-xs text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded transition-colors'
                title={isExpanded ? 'Collapse' : 'Expand'}
              >
                {isExpanded ? (
                  <>
                    <FiMinimize2 size={12} />
                    <span>Collapse</span>
                  </>
                ) : (
                  <>
                    <FiMaximize2 size={12} />
                    <span>Expand</span>
                  </>
                )}
              </button>
            )}

            <button
              onClick={handleCopy}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs transition-all rounded ${
                copied
                  ? 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30'
                  : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
              title='Copy code'
            >
              {copied ? (
                <>
                  <FiCheck size={12} />
                  <span className='font-medium'>Copied!</span>
                </>
              ) : (
                <>
                  <FiCopy size={12} />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div
          className='relative overflow-auto'
          style={{
            maxHeight: maxHeight,
          }}
        >
          <SyntaxHighlighter
            language={language}
            style={theme === 'dark' ? oneDark : oneLight}
            customStyle={{
              margin: 0,
              borderRadius: 0,
              fontSize: '0.875rem',
              lineHeight: '1.7',
              paddingTop: '1rem',
              paddingBottom: '1rem',
              background: 'transparent',
            }}
            showLineNumbers
            wrapLines
            lineNumberStyle={{
              minWidth: '3.5em',
              paddingRight: '1em',
              color: theme === 'dark' ? '#6B7280' : '#9CA3AF',
              backgroundColor: 'transparent',
              userSelect: 'none',
              borderRight: `1px solid ${
                theme === 'dark'
                  ? 'rgba(75, 85, 99, 0.3)'
                  : 'rgba(209, 213, 219, 0.5)'
              }`,
              marginRight: '1em',
            }}
            lineNumberContainerStyle={{
              backgroundColor: 'transparent',
              float: 'left',
              paddingRight: '0',
            }}
            codeTagProps={{
              style: {
                backgroundColor: 'transparent',
              },
            }}
            PreTag={({ children, ...props }) => (
              <pre
                {...props}
                style={{ ...props.style, backgroundColor: 'transparent' }}
              >
                {children}
              </pre>
            )}
          >
            {code}
          </SyntaxHighlighter>

          {isLongCode && !isExpanded && (
            <div className='absolute bottom-0 left-0 right-0 h-12 bg-linear-to-t from-gray-50/95 dark:from-gray-900/95 via-gray-50/60 dark:via-gray-900/60 to-transparent pointer-events-none' />
          )}
        </div>

        {isLongCode && !isExpanded && (
          <div className='px-4 py-2 bg-gray-100 dark:bg-gray-800 border-t border-gray-300 dark:border-gray-700 flex items-center justify-center'>
            <button
              onClick={handleToggleExpand}
              className='text-xs text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300 transition-colors'
            >
              Click &quot;Expand&quot; to view all {lineCount} lines
            </button>
          </div>
        )}
      </div>
    </>
  );
});
