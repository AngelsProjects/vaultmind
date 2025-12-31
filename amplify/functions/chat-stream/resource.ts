import { defineFunction } from '@aws-amplify/backend';

export const chatStream = defineFunction({
  name: 'chat-stream',
  entry: './handler.ts',
  timeoutSeconds: 300, // 5 minutes
  memoryMB: 1024,
});
