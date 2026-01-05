import { defineBackend } from '@aws-amplify/backend';
import { chatStream } from './functions/chat-stream/resource';

export const backend = defineBackend({
  chatStream,
});
