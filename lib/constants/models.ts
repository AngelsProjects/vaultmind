export interface ModelInfo {
  id: string;
  name: string;
  provider: string;
  contextWindow: number;
  supportsVision: boolean;
  supportsReasoning: boolean;
}

export const POPULAR_MODELS: ModelInfo[] = [
  {
    id: 'anthropic/claude-sonnet-4.5',
    name: 'Claude Sonnet 4.5',
    provider: 'Anthropic',
    contextWindow: 200000,
    supportsVision: true,
    supportsReasoning: true,
  },
  {
    id: 'anthropic/claude-opus-4.5',
    name: 'Claude Opus 4.5',
    provider: 'Anthropic',
    contextWindow: 200000,
    supportsVision: true,
    supportsReasoning: true,
  },
  {
    id: 'openai/gpt-4-turbo',
    name: 'GPT-4 Turbo',
    provider: 'OpenAI',
    contextWindow: 128000,
    supportsVision: true,
    supportsReasoning: false,
  },
  {
    id: 'openai/gpt-4o',
    name: 'GPT-4o',
    provider: 'OpenAI',
    contextWindow: 128000,
    supportsVision: true,
    supportsReasoning: false,
  },
  {
    id: 'openai/o1',
    name: 'O1',
    provider: 'OpenAI',
    contextWindow: 200000,
    supportsVision: false,
    supportsReasoning: true,
  },
  {
    id: 'google/gemini-pro-1.5',
    name: 'Gemini Pro 1.5',
    provider: 'Google',
    contextWindow: 1000000,
    supportsVision: true,
    supportsReasoning: false,
  },
  {
    id: 'google/gemini-3-pro-preview',
    name: 'Gemini 3 Pro Preview',
    provider: 'Google',
    contextWindow: 1000000,
    supportsVision: true,
    supportsReasoning: false,
  },
  {
    id: 'google/gemini-flash-1.5',
    name: 'Gemini Flash 1.5',
    provider: 'Google',
    contextWindow: 1000000,
    supportsVision: true,
    supportsReasoning: false,
  },
  {
    id: 'meta-llama/llama-3.3-70b-instruct',
    name: 'Llama 3.3 70B',
    provider: 'Meta',
    contextWindow: 128000,
    supportsVision: false,
    supportsReasoning: false,
  },
  {
    id: 'deepseek/deepseek-chat',
    name: 'DeepSeek Chat',
    provider: 'DeepSeek',
    contextWindow: 64000,
    supportsVision: false,
    supportsReasoning: false,
  },
  {
    id: 'x-ai/grok-2-vision',
    name: 'Grok 2 Vision',
    provider: 'xAI',
    contextWindow: 32000,
    supportsVision: true,
    supportsReasoning: false,
  },
  {
    id:'x-ai/grok-4.1-fast',
    name: 'Grok 4.1 Fast',
    provider: 'xAI',
    contextWindow: 2000000,
    supportsVision: true,
    supportsReasoning: true,
  }
];
