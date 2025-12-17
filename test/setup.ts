import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock environment variables for tests
process.env.OPENROUTER_API_KEY = 'sk-or-v1-test-key';
process.env.OPENROUTER_MODEL = 'anthropic/claude-sonnet-4.5';
