import { defineBackend } from '@aws-amplify/backend';
import { auth } from './auth/resource';
import { data } from './data/resource';
import { chatStream } from './functions/chat-stream/resource';

const backend = defineBackend({
  auth,
  data,
  chatStream,
});

// Add Function URL with streaming support
const chatStreamFunction = backend.chatStream.resources.lambda;

const functionUrl = chatStreamFunction.addFunctionUrl({
  authType: 'NONE', // Change to AWS_IAM if you want authentication
  invokeMode: 'RESPONSE_STREAM',
  cors: {
    allowedOrigins: ['*'], // Change to your domain in production
    allowedMethods: ['POST', 'OPTIONS'],
    allowedHeaders: ['content-type', 'authorization'],
    maxAge: 300,
  },
});

// Export the Function URL
backend.addOutput({
  custom: {
    chatStreamUrl: functionUrl.url,
  },
});
