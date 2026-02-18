import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock environment variables for tests
process.env.OPENROUTER_API_KEY = 'sk-or-v1-test-key';
process.env.OPENROUTER_MODEL = 'anthropic/claude-sonnet-4.6';
process.env.OPENROUTER_APP_URL = 'http://localhost:3000';
process.env.OPENROUTER_APP_NAME = 'Vaultmind Test';
process.env.OPENROUTER_ENABLE_REASONING = 'true';
process.env.OPENROUTER_REASONING_EFFORT = 'high';
