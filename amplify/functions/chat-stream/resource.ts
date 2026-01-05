import { defineFunction } from '@aws-amplify/backend';

export const chatStream = defineFunction({
  name: 'chat-stream',
  entry: './handler.ts',
  timeoutSeconds: 900,
  memoryMB: 1024,
  runtime: 20,
  environment: {
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY || '',
    OPENROUTER_APP_URL:
      process.env.OPENROUTER_APP_URL || 'https://vaultmind.arciniega.io',
    OPENROUTER_APP_NAME: process.env.OPENROUTER_APP_NAME || 'Vaultmind',
  },
  // Add this functionUrl configuration
  functionUrl: {
    authType: 'NONE', // Allows public access (no IAM required)
    cors: {
      allowOrigins: [
        'https://vaultmind.arciniega.io', // Production domain
        'http://localhost:3000', // Local development
      ],
      allowMethods: ['GET', 'POST', 'OPTIONS'], // GET not needed for your use case
      allowHeaders: [
        'content-type',
        'authorization',
        // Add any other headers your frontend sends
      ],
      allowCredentials: false,
      maxAge: 86400, // Seconds
    },
  },
});
