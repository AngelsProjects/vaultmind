import { defineBackend } from '@aws-amplify/backend';
import { chatStream } from './functions/chat-stream/resource';

export const backend = defineBackend({
  chatStream,
});

// create a Function URL for the chatStream lambda
const chatStreamUrl = backend.chatStream.resources.lambda.addFunctionUrl();

// Add the function URL to Amplify outputs
backend.addOutput({
  custom: {
    API: {
      chatStream: {
        url: chatStreamUrl.url ?? '',
        region: backend.chatStream.resources.lambda.env.region,
      },
    },
  },
});
