// @vitest-environment node
import { NextRequest } from 'next/server';
import { expect, it } from 'vitest';
import { proxy } from './proxy';

const policy = () =>
  proxy(new NextRequest('http://localhost/')).headers.get('Content-Security-Policy')!;

it('sends a strict policy with a new nonce on every request', () => {
  const [first, second] = [policy(), policy()];
  expect(first).toMatch(/script-src 'self' 'nonce-[\w=]+' 'strict-dynamic';/);
  expect(first).not.toContain('unsafe');
  expect(first).toContain("connect-src 'self'");
  expect(first).not.toBe(second);
});
