import { defineBackend } from '@aws-amplify/backend';
import { chatStream } from './functions/chat-stream/resource';

export const backend = defineBackend({
  chatStream,
});

/* import { defineBackend } from '@aws-amplify/backend';
import { Duration } from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { chatStream } from './functions/chat-stream/resource';

const backend = defineBackend({
  chatStream,
});

// Add Function URL with streaming support
const chatStreamFunction = backend.chatStream.resources.lambda;

const functionUrl = chatStreamFunction.addFunctionUrl({
  authType: lambda.FunctionUrlAuthType.NONE,
  invokeMode: lambda.InvokeMode.RESPONSE_STREAM,
  cors: {
    allowedOrigins: ['*'],
    allowedMethods: [lambda.HttpMethod.POST, lambda.HttpMethod.OPTIONS],
    allowedHeaders: ['content-type', 'authorization'],
    maxAge: Duration.minutes(5),
  },
});

// Export the Function URL
backend.addOutput({
  custom: {
    chatStreamUrl: functionUrl.url,
  },
});
 */
