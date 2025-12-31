import { defineBackend } from '@aws-amplify/backend';
import { chatStream } from './functions/chat-stream/resource';

const backend = defineBackend({
  chatStream,
});

// Enable Function URL with streaming
backend.chatStream.resources.lambda.addFunctionUrl({
  authType: lambda.FunctionUrlAuthType.NONE, // or AWS_IAM
  invokeMode: lambda.InvokeMode.RESPONSE_STREAM,
  cors: {
    allowedOrigins: ['*'],
    allowedMethods: [lambda.HttpMethod.POST],
    allowedHeaders: ['content-type'],
  },
});
