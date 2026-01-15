'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiStar, FiX } from 'react-icons/fi';
import { POPULAR_MODELS, ModelInfo } from '@/lib/constants/models';

interface ModelSelectorProps {
  value: string;
  onChange: (model: string) => void;
  pinnedModels: string[];
  onTogglePin: (modelId: string) => void;
}

export function ModelSelector({
  value,
  onChange,
  pinnedModels,
  onTogglePin,
}: ModelSelectorProps) {
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const filteredModels = useMemo(() => {
    const searchLower = search.toLowerCase();
    return POPULAR_MODELS.filter(
      (model) =>
        model.name.toLowerCase().includes(searchLower) ||
        model.id.toLowerCase().includes(searchLower) ||
        model.provider.toLowerCase().includes(searchLower)
    );
  }, [search]);

  const pinnedModelsList = useMemo(
    () => POPULAR_MODELS.filter((model) => pinnedModels.includes(model.id)),
    [pinnedModels]
  );

  const selectedModel =
    POPULAR_MODELS.find((m) => m.id === value) ||
    ({
      id: value,
      name: value,
      provider: 'Custom',
      contextWindow: 0,
      supportsVision: false,
      supportsReasoning: false,
    } as ModelInfo);

  return (
    <div className='relative'>
      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
        Model
      </label>

      <button
        type='button'
        onClick={() => setIsOpen(!isOpen)}
        className='w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all'
      >
        <div className='flex items-center justify-between'>
          <div>
            <div className='font-medium text-gray-900 dark:text-gray-100'>
              {selectedModel.name}
            </div>
            <div className='text-xs text-gray-500 dark:text-gray-400'>
              {selectedModel.provider}
            </div>
          </div>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <svg
              className='w-5 h-5 text-gray-400'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M19 9l-7 7-7-7'
              />
            </svg>
          </motion.div>
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className='fixed inset-0 z-40'
              onClick={() => setIsOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className='absolute z-50 w-full mt-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg shadow-xl max-h-96 overflow-hidden'
            >
              {/* Search */}
              <div className='p-3 border-b border-gray-200 dark:border-gray-700'>
                <div className='relative'>
                  <FiSearch className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400' />
                  <input
                    type='text'
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder='Search models...'
                    className='w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm'
                    onClick={(e) => e.stopPropagation()}
                  />
                  {search && (
                    <button
                      type='button'
                      onClick={() => setSearch('')}
                      className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                    >
                      <FiX />
                    </button>
                  )}
                </div>
              </div>

              {/* Pinned Models */}
              {pinnedModelsList.length > 0 && !search && (
                <div className='border-b border-gray-200 dark:border-gray-700'>
                  <div className='px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Pinned Models
                  </div>
                  <div className='max-h-32 overflow-y-auto'>
                    {pinnedModelsList.map((model) => (
                      <ModelItem
                        key={model.id}
                        model={model}
                        isSelected={value === model.id}
                        isPinned={true}
                        onSelect={() => {
                          onChange(model.id);
                          setIsOpen(false);
                        }}
                        onTogglePin={() => onTogglePin(model.id)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* All Models */}
              <div className='overflow-y-auto max-h-64'>
                {filteredModels.length === 0 ? (
                  <div className='px-4 py-8 text-center text-gray-500 dark:text-gray-400'>
                    No models found
                  </div>
                ) : (
                  filteredModels.map((model) => (
                    <ModelItem
                      key={model.id}
                      model={model}
                      isSelected={value === model.id}
                      isPinned={pinnedModels.includes(model.id)}
                      onSelect={() => {
                        onChange(model.id);
                        setIsOpen(false);
                      }}
                      onTogglePin={() => onTogglePin(model.id)}
                    />
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function ModelItem({
  model,
  isSelected,
  isPinned,
  onSelect,
  onTogglePin,
}: {
  model: ModelInfo;
  isSelected: boolean;
  isPinned: boolean;
  onSelect: () => void;
  onTogglePin: () => void;
}) {
  const getKOrMvalue = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    } else {
      return num.toString();
    }
  };

  return (
    <div
      className={`px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer flex items-center justify-between group ${
        isSelected ? 'bg-blue-50 dark:bg-blue-900/20' : ''
      }`}
      onClick={onSelect}
    >
      <div className='flex-1 min-w-0'>
        <div className='flex items-center gap-2'>
          <div className='font-medium text-sm text-gray-900 dark:text-gray-100 truncate'>
            {model.name}
          </div>
          {model.supportsVision && (
            <span className='text-xs px-1.5 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded'>
              Vision
            </span>
          )}
          {model.supportsReasoning && (
            <span className='text-xs px-1.5 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded'>
              Reasoning
            </span>
          )}
        </div>
        <div className='text-xs text-gray-500 dark:text-gray-400'>
          {model.provider} • {getKOrMvalue(model.contextWindow)} context
        </div>
      </div>
      <button
        type='button'
        onClick={(e) => {
          e.stopPropagation();
          onTogglePin();
        }}
        className={`p-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity ${
          isPinned
            ? 'text-yellow-500 opacity-100'
            : 'text-gray-400 hover:text-yellow-500'
        }`}
      >
        <FiStar className={isPinned ? 'fill-current' : ''} />
      </button>
    </div>
  );
}
