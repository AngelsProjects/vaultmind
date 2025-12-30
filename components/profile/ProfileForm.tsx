'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Profile,
  ProfileProvider,
  FileParserEngine,
  ReasoningEffort,
} from '@/lib/types/profile';
import { ModelSelector } from './ModelSelector';
import { FiExternalLink, FiEye, FiEyeOff, FiInfo } from 'react-icons/fi';
import { maskApiKey, validateApiKey } from '@/lib/utils/encryption';

interface ProfileFormProps {
  profile: Profile;
  onChange: (updates: Partial<Profile>) => void;
  onSave: () => void;
  onCancel: () => void;
}

export function ProfileForm({
  profile,
  onChange,
  onSave,
  onCancel,
}: ProfileFormProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(profile.apiKey || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!profile.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!profile.model.trim()) {
      newErrors.model = 'Model is required';
    }

    // Validate API key if provided
    if (apiKeyInput && !validateApiKey(apiKeyInput)) {
      newErrors.apiKey = 'Invalid API key format. Should be sk-or-v1-...';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Update profile with API key
    onChange({ apiKey: apiKeyInput || undefined });
    onSave();
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-6'>
      {/* Basic Settings */}
      <div>
        <h3 className='text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4'>
          Basic Settings
        </h3>

        <div className='space-y-4'>
          {/* Name */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Profile Name
            </label>
            <input
              type='text'
              value={profile.name}
              onChange={(e) => onChange({ name: e.target.value })}
              className='w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
              placeholder='e.g., Staff Software Engineer'
            />
            {errors.name && (
              <p className='mt-1 text-sm text-red-600 dark:text-red-400'>
                {errors.name}
              </p>
            )}
          </div>

          {/* Model Selector */}
          <ModelSelector
            value={profile.model}
            onChange={(model) => onChange({ model })}
            pinnedModels={profile.pinnedModels}
            onTogglePin={(modelId) => {
              const pinned = profile.pinnedModels.includes(modelId)
                ? profile.pinnedModels.filter((id) => id !== modelId)
                : [...profile.pinnedModels, modelId];
              onChange({ pinnedModels: pinned });
            }}
          />

          {/* API Key Configuration */}
          <div>
            <div className='flex items-center justify-between mb-2'>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300'>
                OpenRouter API Key (Optional)
              </label>
              <a
                href='https://openrouter.ai/keys'
                target='_blank'
                rel='noopener noreferrer'
                className='text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1'
              >
                Get API Key <FiExternalLink size={10} />
              </a>
            </div>

            <div className='relative'>
              <input
                type={showApiKey ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(e) => {
                  setApiKeyInput(e.target.value);
                  // Clear error when user types
                  if (errors.apiKey) {
                    setErrors((prev) => {
                      // eslint-disable-next-line @typescript-eslint/no-unused-vars
                      const { apiKey, ...rest } = prev;
                      return rest;
                    });
                  }
                }}
                className='w-full px-4 py-2 pr-10 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm'
                placeholder='sk-or-v1-...'
              />
              <button
                type='button'
                onClick={() => setShowApiKey(!showApiKey)}
                className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
              >
                {showApiKey ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>

            {errors.apiKey && (
              <p className='mt-1 text-sm text-red-600 dark:text-red-400'>
                {errors.apiKey}
              </p>
            )}

            <p className='mt-2 text-xs text-gray-500 dark:text-gray-400'>
              {apiKeyInput ? (
                <>
                  <span className='text-green-600 dark:text-green-400'>✓</span>{' '}
                  Using your API key: {maskApiKey(apiKeyInput)}
                </>
              ) : (
                <>
                  <span className='text-yellow-600 dark:text-yellow-400'>
                    ⚠
                  </span>{' '}
                  Using default system API key. Add your own for better rate
                  limits.
                </>
              )}
            </p>
          </div>

          {/* Provider */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Provider
            </label>
            <select
              value={profile.provider}
              onChange={(e) =>
                onChange({ provider: e.target.value as ProfileProvider })
              }
              className='w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
            >
              <option value='auto'>Auto</option>
              <option value='google-vertex'>Google Vertex</option>
              <option value='anthropic'>Anthropic</option>
              <option value='amazon-bedrock'>Amazon Bedrock</option>
            </select>
          </div>

          {/* File Parser Engine */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              File Parser Engine
            </label>
            <select
              value={profile.fileParserEngine}
              onChange={(e) =>
                onChange({
                  fileParserEngine: e.target.value as FileParserEngine,
                })
              }
              className='w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
            >
              <option value='native'>Native</option>
              <option value='mistral-ocr'>Mistral OCR</option>
              <option value='pdftext'>PDFText</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reasoning Settings */}
      <div>
        <h3 className='text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4'>
          Reasoning Settings
        </h3>

        <div className='space-y-4'>
          {/* Enable Reasoning */}
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                Enable Reasoning
              </label>
              <div className='group relative'>
                <FiInfo className='text-gray-400 cursor-help' size={14} />
                <div className='invisible group-hover:visible absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-2 bg-gray-900 text-white text-xs rounded shadow-lg z-10'>
                  Extended thinking for complex tasks (uses more tokens)
                </div>
              </div>
            </div>
            <button
              type='button'
              onClick={() =>
                onChange({ enableReasoning: !profile.enableReasoning })
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                profile.enableReasoning
                  ? 'bg-blue-600'
                  : 'bg-gray-300 dark:bg-gray-600'
              }`}
            >
              <motion.span
                animate={{ x: profile.enableReasoning ? 20 : 2 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className='inline-block h-4 w-4 rounded-full bg-white'
              />
            </button>
          </div>

          {/* Reasoning Effort */}
          {profile.enableReasoning && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Reasoning Effort
              </label>
              <select
                value={profile.reasoningEffort}
                onChange={(e) =>
                  onChange({
                    reasoningEffort: e.target.value as ReasoningEffort,
                  })
                }
                className='w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
              >
                <option value='xhigh'>Extra High</option>
                <option value='high'>High</option>
                <option value='medium'>Medium</option>
                <option value='low'>Low</option>
                <option value='minimal'>Minimal</option>
                <option value='none'>None</option>
              </select>
            </motion.div>
          )}
        </div>
      </div>

      {/* System Prompt */}
      <div>
        <h3 className='text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4'>
          System Prompt
        </h3>

        <div className='space-y-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Prompt Type
            </label>
            <select
              value={profile.systemPrompt}
              onChange={(e) =>
                onChange({
                  systemPrompt: e.target.value as 'based-on-model' | 'custom',
                })
              }
              className='w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
            >
              <option value='based-on-model'>Based on Model</option>
              <option value='custom'>Custom</option>
            </select>
          </div>

          {profile.systemPrompt === 'custom' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Custom System Prompt
              </label>
              <textarea
                value={profile.customSystemPrompt || ''}
                onChange={(e) =>
                  onChange({ customSystemPrompt: e.target.value })
                }
                rows={6}
                className='w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm'
                placeholder='Enter your custom system prompt...'
              />
            </motion.div>
          )}
        </div>
      </div>

      {/* Model Parameters */}
      <div>
        <h3 className='text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4'>
          Model Parameters
        </h3>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          <NumberInput
            label='Max Tokens'
            value={profile.maxTokens}
            onChange={(v) => onChange({ maxTokens: v })}
            min={0}
            step={100}
            info='0 = unlimited (model default)'
          />
          <NumberInput
            label='Temperature'
            value={profile.temperature}
            onChange={(v) => onChange({ temperature: v })}
            min={0}
            max={2}
            step={0.05}
            info='Higher = more creative, Lower = more focused'
          />
          <NumberInput
            label='Top P'
            value={profile.topP}
            onChange={(v) => onChange({ topP: v })}
            min={0}
            max={1}
            step={0.05}
          />
          <NumberInput
            label='Top K'
            value={profile.topK}
            onChange={(v) => onChange({ topK: v })}
            min={0}
            step={1}
          />
          <NumberInput
            label='Frequency Penalty'
            value={profile.frequencyPenalty}
            onChange={(v) => onChange({ frequencyPenalty: v })}
            min={-2}
            max={2}
            step={0.1}
          />
          <NumberInput
            label='Presence Penalty'
            value={profile.presencePenalty}
            onChange={(v) => onChange({ presencePenalty: v })}
            min={-2}
            max={2}
            step={0.1}
          />
          <NumberInput
            label='Repetition Penalty'
            value={profile.repetitionPenalty}
            onChange={(v) => onChange({ repetitionPenalty: v })}
            min={0}
            max={2}
            step={0.05}
          />
          <NumberInput
            label='Min P'
            value={profile.minP}
            onChange={(v) => onChange({ minP: v })}
            min={0}
            max={1}
            step={0.01}
          />
          <NumberInput
            label='Top A'
            value={profile.topA}
            onChange={(v) => onChange({ topA: v })}
            min={0}
            max={1}
            step={0.05}
          />
          <NumberInput
            label='Chat Memory'
            value={profile.chatMemory}
            onChange={(v) => onChange({ chatMemory: v })}
            min={1}
            max={50}
            step={1}
            info='Number of messages to remember'
          />
        </div>
      </div>

      {/* Additional Settings */}
      <div>
        <h3 className='text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4'>
          Additional Settings
        </h3>

        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
              Web Search
            </label>
            <div className='group relative'>
              <FiInfo className='text-gray-400 cursor-help' size={14} />
              <div className='invisible group-hover:visible absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-2 bg-gray-900 text-white text-xs rounded shadow-lg z-10'>
                Enable web search capabilities (if supported by model)
              </div>
            </div>
          </div>
          <button
            type='button'
            onClick={() => onChange({ webSearch: !profile.webSearch })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              profile.webSearch ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
            }`}
          >
            <motion.span
              animate={{ x: profile.webSearch ? 20 : 2 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className='inline-block h-4 w-4 rounded-full bg-white'
            />
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className='flex gap-3 pt-6 border-t border-gray-200 dark:border-gray-700'>
        <button
          type='button'
          onClick={onCancel}
          className='flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors'
        >
          Cancel
        </button>
        <button
          type='submit'
          className='flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'
        >
          Save Profile
        </button>
      </div>
    </form>
  );
}

function NumberInput({
  label,
  value,
  onChange,
  min,
  max,
  step,
  info,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  info?: string;
}) {
  return (
    <div>
      <div className='flex items-center gap-2 mb-2'>
        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300'>
          {label}
        </label>
        {info && (
          <div className='group relative'>
            <FiInfo className='text-gray-400 cursor-help' size={12} />
            <div className='invisible group-hover:visible absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-gray-900 text-white text-xs rounded shadow-lg z-10 whitespace-normal'>
              {info}
            </div>
          </div>
        )}
      </div>
      <input
        type='number'
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        min={min}
        max={max}
        step={step}
        className='w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
      />
    </div>
  );
}
