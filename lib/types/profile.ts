import { z } from 'zod';
import {
  CODE_REVIEW_SYSTEM_PROMPT,
  DISCOVER_SYSTEM_PROMPT,
  DOCUMENTATION_SYSTEM_PROMPT,
  MAILCHIMP_SYSTEM_PROMPT_V1,
  STAFF_ENGINEER_CODER_SYSTEM_PROMPT,
} from '../ai/system-prompt';

export const ProfileProviderSchema = z.enum([
  'auto',
  'google-vertex',
  'anthropic',
  'amazon-bedrock',
]);

export const FileParserEngineSchema = z.enum([
  'mistral-ocr',
  'native',
  'pdftext',
]);

export const ReasoningEffortSchema = z
  .enum(['xhigh', 'high', 'medium', 'low', 'minimal', 'none'])
  .optional();

export const ProfileSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Name is required'),
  model: z.string().min(1, 'Model is required'),
  provider: ProfileProviderSchema,
  fileParserEngine: FileParserEngineSchema,
  enableReasoning: z.boolean(),
  reasoningEffort: ReasoningEffortSchema,
  systemPrompt: z.enum(['based-on-model', 'custom']),
  customSystemPrompt: z.string().optional(),
  maxTokens: z.number().min(0),
  temperature: z.number().min(0).max(2),
  topP: z.number().min(0).max(1),
  topK: z.number().min(0),
  frequencyPenalty: z.number().min(-2).max(2),
  presencePenalty: z.number().min(-2).max(2),
  repetitionPenalty: z.number().min(0).max(2),
  minP: z.number().min(0).max(1),
  topA: z.number().min(0).max(1),
  chatMemory: z.number().min(1).max(50),
  webSearch: z.boolean(),
  pinnedModels: z.array(z.string()),
  createdAt: z.number(),
  updatedAt: z.number(),
  apiKey: z.string().optional(),
});

export type Profile = z.infer<typeof ProfileSchema>;
export type ProfileProvider = z.infer<typeof ProfileProviderSchema>;
export type FileParserEngine = z.infer<typeof FileParserEngineSchema>;
export type ReasoningEffort = z.infer<typeof ReasoningEffortSchema>;

// Default profile based on environment variables
export const DEFAULT_PROFILE: Omit<Profile, 'id' | 'createdAt' | 'updatedAt'> =
  {
    name: 'Default Profile',
    model: 'anthropic/claude-sonnet-4.6',
    provider: 'auto',
    fileParserEngine: 'native',
    enableReasoning: false,
    systemPrompt: 'based-on-model',
    customSystemPrompt: '',
    maxTokens: 0,
    temperature: 1,
    topP: 1,
    topK: 0,
    frequencyPenalty: 0,
    presencePenalty: 0,
    repetitionPenalty: 1,
    minP: 0,
    topA: 0,
    chatMemory: 12,
    webSearch: false,
    pinnedModels: [],
    apiKey: undefined,
  };

// Preset profiles
export const PRESET_PROFILES: Array<
  Omit<Profile, 'id' | 'createdAt' | 'updatedAt'>
> = [
  {
    name: 'Staff Software Engineer (Coder)',
    model: 'anthropic/claude-sonnet-4.6',
    provider: 'auto',
    fileParserEngine: 'native',
    enableReasoning: true,
    reasoningEffort: 'high',
    systemPrompt: 'custom',
    customSystemPrompt: STAFF_ENGINEER_CODER_SYSTEM_PROMPT,
    maxTokens: 0,
    temperature: 0.1,
    topP: 0.95,
    topK: 40,
    frequencyPenalty: 0.0,
    presencePenalty: 0.0,
    repetitionPenalty: 1.0,
    minP: 0.05,
    topA: 0.0,
    chatMemory: 20,
    webSearch: false,
    pinnedModels: [
      'anthropic/claude-sonnet-4.6',
      'openai/gpt-4-turbo',
      'google/gemini-pro-1.5',
    ],
  },
  {
    name: 'Staff Software Engineer (Coder - Mailchimp)',
    model: 'anthropic/claude-sonnet-4.6',
    provider: 'auto',
    fileParserEngine: 'native',
    enableReasoning: true,
    reasoningEffort: 'high',
    systemPrompt: 'custom',
    customSystemPrompt: MAILCHIMP_SYSTEM_PROMPT_V1,
    maxTokens: 0,
    temperature: 0.1,
    topP: 0.95,
    topK: 40,
    frequencyPenalty: 0.0,
    presencePenalty: 0.0,
    repetitionPenalty: 1.0,
    minP: 0.05,
    topA: 0.0,
    chatMemory: 20,
    webSearch: false,
    pinnedModels: [
      'anthropic/claude-sonnet-4.6',
      'openai/gpt-4-turbo',
      'google/gemini-pro-1.5',
    ],
  },
  {
    name: 'Software Architect Code Reviewer',
    model: 'anthropic/claude-sonnet-4.6',
    provider: 'auto',
    fileParserEngine: 'native',
    enableReasoning: true,
    reasoningEffort: 'high',
    systemPrompt: 'custom',
    customSystemPrompt: CODE_REVIEW_SYSTEM_PROMPT,
    maxTokens: 0,
    temperature: 0.2,
    topP: 0.9,
    topK: 50,
    frequencyPenalty: 0.2,
    presencePenalty: 0.0,
    repetitionPenalty: 1.05,
    minP: 0.05,
    topA: 0.0,
    chatMemory: 10,
    webSearch: false,
    pinnedModels: [
      'anthropic/claude-sonnet-4.6',
      'openai/gpt-4-turbo',
      'google/gemini-pro-1.5',
    ],
  },
  {
    name: 'Expert Software Architect (Research Focused)',
    model: 'google/gemini-3-pro-preview',
    provider: 'auto',
    fileParserEngine: 'mistral-ocr',
    enableReasoning: true,
    reasoningEffort: 'high',
    systemPrompt: 'custom',
    customSystemPrompt: DISCOVER_SYSTEM_PROMPT,
    maxTokens: 0,
    temperature: 0.25,
    topP: 0.9,
    topK: 50,
    frequencyPenalty: 0.1,
    presencePenalty: 0.0,
    repetitionPenalty: 1.075,
    minP: 0.05,
    topA: 0.0,
    chatMemory: 20,
    webSearch: true,
    pinnedModels: [
      'google/gemini-3-pro-preview',
      'anthropic/claude-sonnet-4.6',
      'openai/gpt-4-turbo',
    ],
  },
  {
    name: 'Expert Software Architect (Documentation Focused)',
    model: 'anthropic/claude-sonnet-4.6',
    provider: 'auto',
    fileParserEngine: 'native',
    enableReasoning: true,
    reasoningEffort: 'high',
    systemPrompt: 'custom',
    customSystemPrompt: DOCUMENTATION_SYSTEM_PROMPT,
    maxTokens: 0,
    temperature: 0.25,
    topP: 0.9,
    topK: 0,
    frequencyPenalty: 0.1,
    presencePenalty: 0.0,
    repetitionPenalty: 1.05,
    minP: 0.05,
    topA: 0.0,
    chatMemory: 15,
    webSearch: false,
    pinnedModels: [
      'anthropic/claude-sonnet-4.6',
      'openai/gpt-4-turbo',
      'google/gemini-pro-1.5',
    ],
  },
  {
    name: 'Staff Software Engineer',
    model: 'anthropic/claude-sonnet-4.6',
    provider: 'auto',
    fileParserEngine: 'native',
    enableReasoning: true,
    reasoningEffort: 'high',
    systemPrompt: 'custom',
    customSystemPrompt: `You are an expert Staff Software Engineer with deep knowledge in system design, architecture, and best practices. You provide clear, concise, and technically accurate responses. You focus on:
- Scalable and maintainable solutions
- Best practices and design patterns
- Performance and security considerations
- Code quality and testing strategies
- Clear explanations with practical examples`,
    maxTokens: 0,
    temperature: 0.2,
    topP: 0.9,
    topK: 50,
    frequencyPenalty: 0.3,
    presencePenalty: 0.0,
    repetitionPenalty: 1.1,
    minP: 0.05,
    topA: 0.0,
    chatMemory: 15,
    webSearch: false,
    pinnedModels: [
      'anthropic/claude-sonnet-4.6',
      'openai/gpt-4-turbo',
      'google/gemini-pro-1.5',
    ],
  },
  {
    name: 'Expert Research Product Owner',
    model: 'openai/gpt-4-turbo',
    provider: 'auto',
    fileParserEngine: 'native',
    enableReasoning: true,
    reasoningEffort: 'high',
    systemPrompt: 'custom',
    customSystemPrompt: `You are an expert Product Owner with extensive experience in product strategy, user research, and agile methodologies. You help with:
- Product vision and roadmap planning
- User story creation and refinement
- Market research and competitive analysis
- Stakeholder management
- Prioritization frameworks (RICE, MoSCoW, etc.)
- Data-driven decision making

You provide strategic insights backed by research and best practices.`,
    maxTokens: 0,
    temperature: 0.4,
    topP: 0.9,
    topK: 50,
    frequencyPenalty: 0.4,
    presencePenalty: 0.1,
    repetitionPenalty: 1.15,
    minP: 0.05,
    topA: 0.0,
    chatMemory: 20,
    webSearch: true,
    pinnedModels: ['openai/gpt-4-turbo', 'anthropic/claude-sonnet-4.6'],
  },
  {
    name: 'Expert Product Investigator',
    model: 'google/gemini-pro-1.5',
    provider: 'auto',
    fileParserEngine: 'mistral-ocr',
    enableReasoning: true,
    reasoningEffort: 'xhigh',
    systemPrompt: 'custom',
    customSystemPrompt: `You are an expert Product Investigator specialized in deep analysis and research. Your expertise includes:
- Competitive intelligence gathering
- Market trend analysis
- Feature comparison and benchmarking
- Technical feasibility assessment
- Risk and opportunity identification
- Data synthesis and insight generation

You approach problems methodically, asking clarifying questions and providing comprehensive, well-researched answers with supporting evidence.`,
    maxTokens: 0,
    temperature: 0.3,
    topP: 0.95,
    topK: 60,
    frequencyPenalty: 0.5,
    presencePenalty: 0.2,
    repetitionPenalty: 1.2,
    minP: 0.08,
    topA: 0.0,
    chatMemory: 25,
    webSearch: true,
    pinnedModels: [
      'google/gemini-pro-1.5',
      'anthropic/claude-sonnet-4.6',
      'openai/gpt-4-turbo',
    ],
  },
];
