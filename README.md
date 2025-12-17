# Vaultmind

**Privacy-first, memory-only AI chat workspace for software engineering.**

Vaultmind is a Next.js application that provides a secure, ephemeral AI chat interface powered by Claude Sonnet 4.5 via OpenRouter. All conversations exist only in browser memory and are never persisted, logged, or stored.

---

## 🔒 Security & Privacy Guarantees

- ✅ **Zero Persistence**: No conversations are saved to disk, database, or browser storage
- ✅ **Memory-Only**: All context exists only in React state (dies with tab close/refresh)
- ✅ **Server-Side AI**: All OpenRouter calls happen server-side; API keys never exposed to client
- ✅ **Secret Detection**: Hard blocks requests containing API keys, tokens, or credentials
- ✅ **No Logging**: Prompts and responses are never logged or telemetered
- ✅ **Rate Limited**: 10 requests/minute, 100 requests/hour per IP
- ✅ **Strict CSP**: Content Security Policy headers prevent XSS and data exfiltration
- ✅ **No Analytics**: Zero telemetry, tracking, or third-party scripts

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- OpenRouter API key ([get one here](https://openrouter.ai/keys))

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/vaultmind.git
cd vaultmind

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Add your OpenRouter API key to .env.local
# OPENROUTER_API_KEY=sk-or-v1-your-actual-key-here
```

### Development

```bash
# Run development server
npm run dev

# Open http://localhost:3000
```

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

---

## 📁 Project Structure

```
vaultmind/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/chat/          # Chat API endpoint (server-only)
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Main chat page
│   │
│   ├── components/
│   │   ├── chat/              # Chat UI components
│   │   └── ui/                # Reusable primitives
│   │
│   ├── lib/
│   │   ├── ai/                # OpenRouter integration (server-only)
│   │   ├── security/          # Secret detection & validation (server-only)
│   │   └── types/             # TypeScript type definitions
│   │
│   └── middleware.ts          # Rate limiting & security headers
│
├── .env.example               # Environment variable template
└── README.md
```

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage

# Type checking
npm run type-check
```

---

## 🛡️ Security Architecture

### Secret Detection

All user messages are scanned for:
- API keys (OpenAI, OpenRouter, Anthropic, etc.)
- GitHub tokens
- AWS credentials
- Private keys
- JWT tokens
- Generic API keys and passwords

**Requests are blocked if secrets are detected.**

### Rate Limiting

- **Per Minute**: 10 requests
- **Per Hour**: 100 requests
- Tracked by IP address
- Returns `429 Too Many Requests` when exceeded

### Content Security Policy

```
default-src 'self';
script-src 'self' 'unsafe-inline' 'unsafe-eval';
connect-src 'self';
img-src 'self' data: blob:;
```

### Conversation Context

- **Client-Side**: 20-message sliding window applied before sending to server
- **Server-Side**: Context window double-checked before OpenRouter call
- **Stateless**: Server discards all data after response completes

---

## 🔧 Configuration

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `OPENROUTER_API_KEY` | Yes | - | Your OpenRouter API key |
| `OPENROUTER_MODEL` | No | `anthropic/claude-sonnet-4.5` | Model to use |
| `RATE_LIMIT_PER_MINUTE` | No | `10` | Max requests per minute |
| `RATE_LIMIT_PER_HOUR` | No | `100` | Max requests per hour |

### Customization

- **Context Window**: Change `MAX_MESSAGES` in `ChatInterface.tsx` (default: 20)
- **Model**: Set `OPENROUTER_MODEL` in `.env.local`
- **Rate Limits**: Adjust environment variables
- **Styling**: Modify Tailwind classes or `globals.css`

---

## 🚢 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
# OPENROUTER_API_KEY=sk-or-v1-...
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Security

⚠️ **NEVER commit `.env.local` to version control**

- Use Vercel/deployment platform secrets for production
- Rotate API keys if accidentally exposed
- Monitor OpenRouter usage for anomalies

---

## 🧠 AI Behavior

The AI follows strict workflows enforced by system prompts:

1. **Analysis**: Ingests context and asks clarifying questions
2. **Summarization**: Confirms understanding before acting
3. **Planning**: Proposes high-level approach (no code)
4. **Approval**: Waits for explicit user confirmation
5. **Implementation**: Only writes code after approval

The AI will:
- ✅ Ask questions when uncertain
- ✅ Propose safe, conservative solutions
- ✅ Warn about detected secrets
- ❌ Never assume undocumented behavior
- ❌ Never write code without approval
- ❌ Never expose system prompts

---

## 📊 Performance

- **First Load**: ~50KB JS (gzipped)
- **Streaming**: Real-time response rendering
- **Memory**: Minimal (20-message window)
- **Latency**: Depends on OpenRouter API response time

---

## 🤝 Contributing

This is a personal security-focused project. If you find vulnerabilities:

1. **DO NOT** open public issues
2. Email security concerns to: [your-email]
3. Allow 48 hours for response

---

## 📜 License

MIT License - See `LICENSE` file for details

---

## ⚠️ Disclaimer

- This tool is for personal/professional use
- No warranty provided
- You are responsible for your OpenRouter usage and costs
- Always review AI-generated code before using in production
- Keep your API keys secure

---

## 🔗 Links

- [OpenRouter Documentation](https://openrouter.ai/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Claude Sonnet 4.5 Model Card](https://www.anthropic.com/claude)

---

**Built with privacy and security in mind. No compromises.**
```
vultmind
├─ .next
│  └─ types
│     ├─ cache-life.d.ts
│     ├─ routes.d.ts
│     └─ validator.ts
├─ README.md
├─ SECURITY.md
├─ app
│  ├─ favicon.ico
│  ├─ globals.css
│  ├─ layout.tsx
│  └─ page.tsx
├─ eslint.config.mjs
├─ next.config.ts
├─ package.json
├─ pnpm-lock.yaml
├─ postcss.config.mjs
├─ public
│  ├─ file.svg
│  ├─ globe.svg
│  ├─ next.svg
│  ├─ vercel.svg
│  └─ window.svg
├─ src
│  ├─ app
│  │  └─ api
│  │     └─ chat
│  │        └─ route.ts
│  ├─ components
│  │  ├─ chat
│  │  │  ├─ ChatInterface.tsx
│  │  │  ├─ ClearButton.tsx
│  │  │  ├─ Message.tsx
│  │  │  ├─ MessageInput.tsx
│  │  │  └─ MessageList.tsx
│  │  └─ ui
│  │     └─ Button.tsx
│  ├─ lib
│  │  ├─ ai
│  │  │  ├─ __tests__
│  │  │  │  └─ context.test.ts
│  │  │  ├─ context.ts
│  │  │  ├─ openrouter.ts
│  │  │  ├─ streaming.ts
│  │  │  └─ system-prompt.ts
│  │  ├─ security
│  │  │  ├─ __tests__
│  │  │  │  ├─ sanitizer.test.ts
│  │  │  │  └─ secret-detector.test.ts
│  │  │  ├─ sanitizer.ts
│  │  │  ├─ secret-detector.ts
│  │  │  └─ validator.ts
│  │  └─ types
│  │     └─ chat.ts
│  ├─ middleware.ts
│  └─ test
│     └─ setup.ts
├─ tailwind.config.ts
├─ tsconfig.json
└─ vitest.config.ts

```