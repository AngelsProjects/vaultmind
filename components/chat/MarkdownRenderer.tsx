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
import { useState, useRef, useEffect } from 'react';
import { FiCheck, FiCopy } from 'react-icons/fi';
import { useTheme } from '@/lib/context/ThemeContext';
import type { Components } from 'react-markdown';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export function MarkdownRenderer({
  content,
  className = '',
}: MarkdownRendererProps) {
  const { theme } = useTheme();

  const components: Components = {
    // Code blocks with syntax highlighting and copy button
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      const language = match ? match[1] : '';
      const code = String(children).replace(/\n$/, '');

      return !inline && language ? (
        <CodeBlock code={code} language={language} theme={theme} />
      ) : (
        <code
          className='px-1.5 py-0.5 mx-0.5 bg-gray-100 dark:bg-gray-800 text-pink-600 dark:text-pink-400 rounded text-[0.875em] font-mono border border-gray-200 dark:border-gray-700'
          {...props}
        >
          {children}
        </code>
      );
    },

    // Headings with proper hierarchy
    h1({ children }) {
      return (
        <h1 className='text-3xl font-bold mt-6 mb-4 text-gray-900 dark:text-gray-100 border-b border-gray-200 dark:border-gray-800 pb-2'>
          {children}
        </h1>
      );
    },
    h2({ children }) {
      return (
        <h2 className='text-2xl font-bold mt-5 mb-3 text-gray-900 dark:text-gray-100'>
          {children}
        </h2>
      );
    },
    h3({ children }) {
      return (
        <h3 className='text-xl font-semibold mt-4 mb-2 text-gray-900 dark:text-gray-100'>
          {children}
        </h3>
      );
    },
    h4({ children }) {
      return (
        <h4 className='text-lg font-semibold mt-3 mb-2 text-gray-900 dark:text-gray-100'>
          {children}
        </h4>
      );
    },
    h5({ children }) {
      return (
        <h5 className='text-base font-semibold mt-2 mb-1 text-gray-900 dark:text-gray-100'>
          {children}
        </h5>
      );
    },
    h6({ children }) {
      return (
        <h6 className='text-sm font-semibold mt-2 mb-1 text-gray-700 dark:text-gray-300'>
          {children}
        </h6>
      );
    },

    // Paragraphs with proper spacing
    p({ children }) {
      return (
        <p className='mb-4 leading-7 text-gray-800 dark:text-gray-200 last:mb-0'>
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
        <li className='leading-7 text-gray-800 dark:text-gray-200 pl-2'>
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
}

// Separate CodeBlock component with copy functionality
function CodeBlock({
  code,
  language,
  theme,
}: {
  code: string;
  language: string;
  theme: 'light' | 'dark';
}) {
  const [copied, setCopied] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const container = containerRef.current;
    const header = headerRef.current;

    if (!container || !header) return;

    // Create intersection observer to detect when header should be sticky
    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        // Header is sticky when it's not fully visible at the top
        setIsSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      {
        threshold: [1],
        rootMargin: '-1px 0px 0px 0px', // Trigger just before it goes out of view
      }
    );

    observerRef.current.observe(header);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ctrl/Cmd + Shift + C to copy code when focused on container
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'c') {
        if (containerRef.current?.contains(document.activeElement)) {
          e.preventDefault();
          handleCopy();
        }
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, []);

  return (
    <div ref={containerRef} className='relative group my-4'>
      {/* Sticky Header */}
      <div
        ref={headerRef}
        className={`sticky top-0 z-10 flex items-center justify-between px-4 py-2 bg-gray-800 dark:bg-gray-950 border-b border-gray-700 dark:border-gray-800 rounded-t-lg transition-all duration-200 ${
          isSticky
            ? 'shadow-lg shadow-black/20 backdrop-blur-sm bg-gray-800/95 dark:bg-gray-950/95'
            : ''
        }`}
      >
        <div className='flex items-center gap-3'>
          <span className='text-xs font-medium text-gray-300 dark:text-gray-400 uppercase tracking-wide'>
            {language}
          </span>
          {isSticky && (
            <span className='text-xs text-gray-500 dark:text-gray-600 animate-pulse'>
              • Scrolling
            </span>
          )}
        </div>

        <button
          onClick={handleCopy}
          className={`flex items-center gap-1.5 px-2.5 py-1 text-xs transition-all ${
            copied
              ? 'text-green-400 bg-green-900/30'
              : 'text-gray-300 hover:text-white bg-gray-700 hover:bg-gray-600 dark:bg-gray-800 dark:hover:bg-gray-700'
          } rounded`}
          title='Copy code'
        >
          {copied ? (
            <>
              <FiCheck size={12} />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <FiCopy size={12} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code content */}
      <div className='relative'>
        <SyntaxHighlighter
          language={language}
          style={theme === 'dark' ? oneDark : oneLight}
          customStyle={{
            margin: 0,
            borderTopLeftRadius: 0,
            borderTopRightRadius: 0,
            borderBottomLeftRadius: '0.5rem',
            borderBottomRightRadius: '0.5rem',
            fontSize: '0.875rem',
            lineHeight: '1.7',
            paddingTop: '1rem',
            paddingBottom: '1rem',
          }}
          showLineNumbers
          wrapLines
          lineNumberStyle={{
            minWidth: '3em',
            paddingRight: '1em',
            color: theme === 'dark' ? '#4B5563' : '#9CA3AF',
            userSelect: 'none',
          }}
        >
          {code}
        </SyntaxHighlighter>

        {/* Gradient fade at top when sticky */}
        {isSticky && (
          <div className='absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-gray-900/50 to-transparent pointer-events-none' />
        )}
      </div>
    </div>
  );
}
