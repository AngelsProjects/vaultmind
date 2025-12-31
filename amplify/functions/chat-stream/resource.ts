import { defineFunction } from '@aws-amplify/backend';

export const chatStream = defineFunction({
  name: 'chat-stream',
  entry: './handler.ts',
  timeoutSeconds: 300, // 5 minutes
  memoryMB: 1024,
  runtime: 20,
  environment: {
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY || '',
    OPENROUTER_APP_URL:
      process.env.OPENROUTER_APP_URL || 'https://vaultmind.arciniega.io',
    OPENROUTER_APP_NAME: process.env.OPENROUTER_APP_NAME || 'Vaultmind',
  },
});
