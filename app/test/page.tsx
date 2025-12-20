'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MarkdownRenderer } from '@/components/chat/MarkdownRenderer';
import {
  TEST_MESSAGES,
  EDGE_CASE_CATEGORIES,
} from '@/lib/constants/test-messages';
import { FiCheck, FiX, FiChevronDown, FiChevronRight } from 'react-icons/fi';

type TestCategory = keyof typeof TEST_MESSAGES;
type EdgeCaseCategory = keyof typeof EDGE_CASE_CATEGORIES;

export default function TestPage() {
  const [selectedTest, setSelectedTest] = useState<TestCategory>('headers');
  const [customMarkdown, setCustomMarkdown] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(['basic'])
  );

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const testCategories = [
    {
      id: 'basic',
      name: 'Basic Formatting',
      tests: [
        { id: 'headers', name: 'Headers (H1-H6)' },
        { id: 'textFormatting', name: 'Text Formatting' },
        { id: 'inlineCode', name: 'Inline Code' },
        { id: 'links', name: 'Links' },
        { id: 'horizontalRules', name: 'Horizontal Rules' },
      ],
    },
    {
      id: 'advanced',
      name: 'Advanced Features',
      tests: [
        { id: 'codeBlocks', name: 'Code Blocks (Multi-language)' },
        { id: 'math', name: 'Math (LaTeX)' },
        { id: 'tables', name: 'Tables' },
        { id: 'blockquotes', name: 'Blockquotes' },
      ],
    },
    {
      id: 'lists',
      name: 'Lists',
      tests: [{ id: 'lists', name: 'All List Types' }],
    },
    {
      id: 'complex',
      name: 'Complex Content',
      tests: [
        { id: 'mixedComplex', name: 'Mixed Complex Content' },
        { id: 'realWorld', name: 'Real-world Example (API Docs)' },
      ],
    },
    {
      id: 'stress',
      name: 'Stress Tests',
      tests: [
        { id: 'performance', name: 'Performance Test (Long Content)' },
        { id: 'edgeCases', name: 'Edge Cases' },
      ],
    },
  ];

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-900'>
      {/* Header */}
      <header className='bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10'>
        <div className='max-w-7xl mx-auto px-4 py-4'>
          <h1 className='text-2xl font-bold text-gray-900 dark:text-gray-100'>
            Markdown Renderer Test Suite
          </h1>
          <p className='text-sm text-gray-600 dark:text-gray-400 mt-1'>
            Test all formatting features and edge cases
          </p>
        </div>
      </header>

      <div className='max-w-7xl mx-auto px-4 py-6'>
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-6'>
          {/* Sidebar - Test Selection */}
          <div className='lg:col-span-3'>
            <div className='bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 sticky top-24'>
              <h2 className='text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4'>
                Test Categories
              </h2>

              <div className='space-y-2'>
                {testCategories.map((category) => (
                  <div key={category.id}>
                    <button
                      onClick={() => toggleCategory(category.id)}
                      className='w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
                    >
                      <span>{category.name}</span>
                      {expandedCategories.has(category.id) ? (
                        <FiChevronDown size={16} />
                      ) : (
                        <FiChevronRight size={16} />
                      )}
                    </button>

                    <AnimatePresence>
                      {expandedCategories.has(category.id) && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className='overflow-hidden'
                        >
                          <div className='ml-4 mt-1 space-y-1'>
                            {category.tests.map((test) => (
                              <button
                                key={test.id}
                                onClick={() =>
                                  setSelectedTest(test.id as TestCategory)
                                }
                                className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-colors ${
                                  selectedTest === test.id
                                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium'
                                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                                }`}
                              >
                                {test.name}
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>

              {/* Custom Test */}
              <div className='mt-6 pt-6 border-t border-gray-200 dark:border-gray-700'>
                <h3 className='text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2'>
                  Custom Test
                </h3>
                <textarea
                  value={customMarkdown}
                  onChange={(e) => setCustomMarkdown(e.target.value)}
                  placeholder='Enter custom markdown...'
                  className='w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                  rows={4}
                />
              </div>
            </div>
          </div>

          {/* Main Content - Test Display */}
          <div className='lg:col-span-9 space-y-6'>
            {/* Source Code View */}
            <div className='bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden'>
              <div className='px-4 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700'>
                <h3 className='text-sm font-semibold text-gray-900 dark:text-gray-100'>
                  Markdown Source
                </h3>
              </div>
              <div className='p-4'>
                <pre className='text-sm text-gray-800 dark:text-gray-200 font-mono whitespace-pre-wrap break-words bg-gray-50 dark:bg-gray-900 p-4 rounded-lg overflow-x-auto'>
                  {customMarkdown || TEST_MESSAGES[selectedTest]}
                </pre>
              </div>
            </div>

            {/* Rendered Output */}
            <div className='bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden'>
              <div className='px-4 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between'>
                <h3 className='text-sm font-semibold text-gray-900 dark:text-gray-100'>
                  Rendered Output
                </h3>
                <div className='flex items-center gap-2'>
                  <span className='flex items-center gap-1 text-xs text-green-600 dark:text-green-400'>
                    <FiCheck size={14} />
                    Rendering
                  </span>
                </div>
              </div>
              <div className='p-6'>
                <div className='prose-container'>
                  <MarkdownRenderer
                    content={customMarkdown || TEST_MESSAGES[selectedTest]}
                  />
                </div>
              </div>
            </div>

            {/* Edge Cases Section */}
            {selectedTest === 'edgeCases' && (
              <div className='space-y-4'>
                <h2 className='text-xl font-bold text-gray-900 dark:text-gray-100'>
                  Additional Edge Cases
                </h2>

                {Object.entries(EDGE_CASE_CATEGORIES).map(
                  ([category, cases]) => (
                    <div
                      key={category}
                      className='bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden'
                    >
                      <div className='px-4 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700'>
                        <h3 className='text-sm font-semibold text-gray-900 dark:text-gray-100 capitalize'>
                          {category} Edge Cases
                        </h3>
                      </div>
                      <div className='p-4 space-y-4'>
                        {Object.entries(cases).map(([name, content]) => (
                          <div
                            key={name}
                            className='border-b border-gray-200 dark:border-gray-700 last:border-0 pb-4 last:pb-0'
                          >
                            <h4 className='text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wide'>
                              {name.replace(/([A-Z])/g, ' $1').trim()}
                            </h4>
                            <div className='bg-gray-50 dark:bg-gray-900 p-3 rounded-lg'>
                              <MarkdownRenderer content={content} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
