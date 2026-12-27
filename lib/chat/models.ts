export interface ModelOption {
  id: string;
  name: string;
}

/** Checked against the live OpenRouter catalog by `pnpm check:models`. */
export const MODELS = [
  { id: 'anthropic/claude-sonnet-5.6', name: 'Claude Sonnet 5.6' },
  { id: 'anthropic/claude-opus-5.6', name: 'Claude Opus 5.6' },
  { id: 'anthropic/claude-haiku-5.5', name: 'Claude Haiku 5.5' },
  { id: 'openai/gpt-6.3-astra', name: 'GPT-6.3 Astra' },
  { id: 'openai/gpt-6.2-sol', name: 'GPT-6.2 Sol' },
  { id: 'openai/gpt-6-luna', name: 'GPT-6 Luna' },
  { id: 'google/gemini-4-neon', name: 'Gemini 4 Neon' },
  { id: 'google/gemini-3.8-flash', name: 'Gemini 3.8 Flash' },
  { id: 'mistralai/mistral-large-4-0', name: 'Mistral Large 4' },
  { id: 'deepseek/deepseek-v4.1-flash', name: 'DeepSeek V4.1 Flash' },
  { id: 'qwen/qwen4-max', name: 'Qwen4 Max' },
  { id: 'x-ai/grok-4.7', name: 'Grok 4.7' },
] as const satisfies readonly ModelOption[];

export type ModelId = (typeof MODELS)[number]['id'];

export const MODEL_IDS = MODELS.map((m) => m.id) as [ModelId, ...ModelId[]];

export const DEFAULT_MODEL: ModelId = 'anthropic/claude-sonnet-5.6';
