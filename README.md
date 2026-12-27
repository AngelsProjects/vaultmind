# Vaultmind

An AI chat that finds keys, tokens and passwords in your message and masks them **before the text leaves your browser**.

![The message on the left contains credentials; the preview on the right shows each one masked.](docs/images/compose.jpg)

Developers paste logs, config files and stack traces into AI chats, and credentials go with them. Vaultmind shows both versions side by side while you type: what you wrote, and what the AI will receive.

## Try it

You need Node.js 22 or later and pnpm.

```bash
pnpm install
pnpm dev
```

Open <http://localhost:3000> and choose **Try an example with fake secrets**. The app starts in demo mode, which replies with the exact text the server received and calls no AI service. No account, key or environment variable is needed.

To talk to a real model, open **Settings** and enter your own [OpenRouter key](https://openrouter.ai/keys). OpenRouter charges your account for each message.

![The demo reply repeats the message as the server received it, with placeholders instead of credentials.](docs/images/reply.jpg)

## How it works

```
browser                                 server                       OpenRouter
draft ──▶ detect ──▶ mask ──▶ POST ──▶  detect again ──▶ forward ──▶ model
                      │                 (422 if a secret remains)
                      └─ value ↔ placeholder map, in memory only
```

- **Detection** ([`lib/redaction/rules.ts`](lib/redaction/rules.ts)): rules cover provider keys (OpenAI, Anthropic, OpenRouter, GitHub, GitLab, AWS, Google, Stripe, Slack, npm, SendGrid), private keys, JWTs, bearer and basic authentication, `curl -u`, passwords inside URLs, `.env` lines, and assignments such as `password: "…"` in common languages. Code like `password: string` or `process.env.API_KEY` is left alone.
- **Masking** ([`lib/redaction/redact.ts`](lib/redaction/redact.ts)): each value becomes a placeholder such as `[GITHUB_TOKEN_1]`. The same value keeps the same placeholder during the conversation, so the model can still tell two credentials apart. Overlapping matches are merged. Once a password is known, later copies are masked even without the word "password" next to them, if it is long enough not to be confused with ordinary text.
- **One route** ([`app/api/chat/route.ts`](app/api/chat/route.ts)): it checks the request, scans it again, and streams the reply. The server has no OpenRouter key of its own.
- **Content Security Policy** ([`proxy.ts`](proxy.ts)): a new nonce per request, no `unsafe-inline`, and no remote images.

It is built with Next.js 16, React 19, TypeScript in strict mode, Tailwind CSS 4, Zod and Vitest.

## What it does not do

Detection recognizes known formats and common ways of writing a password. It misses secrets with no recognizable shape, such as a password on a line by itself, and it does not look for personal data. **Check the preview before you send.** [SECURITY.md](SECURITY.md) describes what is protected, what is not, and where the data goes.

## Development

```bash
pnpm type-check
pnpm lint
pnpm test
pnpm build
pnpm check:models   # compares the model list with the live OpenRouter catalog
```

Every credential in the tests is invented and assembled at runtime ([`lib/redaction/fixtures.ts`](lib/redaction/fixtures.ts)), so no complete token appears in the source.

## License

[MIT](LICENSE)
