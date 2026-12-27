# Security

## What Vaultmind protects

It reduces the chance of sending a credential to an AI provider by accident. The browser masks what it recognizes, and the server scans the text again and refuses the request if a recognizable secret is still there.

## Where the data goes

| Data | Browser | This app's server | OpenRouter and the model |
| --- | --- | --- | --- |
| Text you type | In memory, until you send or reload | Never, except the masked version | Masked version only |
| Detected secrets | In memory, to reuse placeholders, until you start a new chat or reload | Never | Never |
| Conversation | In memory: your messages already masked, replies as they arrived | Passes through, not stored or logged by the app | Subject to their own policies |
| Your OpenRouter key | In memory, until you return to demo mode or reload | Passes through on each request, not stored or logged by the app | Used to authenticate |

The app writes nothing to `localStorage`, `sessionStorage`, IndexedDB or cookies. Version 0.1 did keep the API key in `localStorage`, only lightly obfuscated, along with drafts. This version deletes those entries when it opens.

In demo mode, nothing goes to OpenRouter.

## Known limits

- **Detection is based on patterns.** A secret with no known prefix and no telling context, such as a password alone on a line or an unquoted one made only of letters that looks like a word or a type name, may not be found. Neither is one that is encoded or split across lines. Personal data is out of scope.
- **A few values can be cut short.** In running text, punctuation at the end of an unquoted password is taken as part of the sentence and stays visible. The opposite also happens: some harmless code is masked.
- **Only recognized text is masked.** User names, host names and internal URLs stay visible.
- **Replies are shown as they arrive.** They are masked only when they are sent back as conversation history.
- **Your key passes through the server** in live mode. If you do not trust whoever runs a copy, use demo mode, or run it yourself.
- **There is no rate limit.** The server has no paid key to drain, but a public deployment should set limits at the hosting platform.
- **Hosting platforms may keep their own access logs.** The app sends message text and keys in the request body and headers, never in the URL.

## Protections in the code

- The server never reads an OpenRouter key from its environment, so visitors cannot spend the owner's credit. A test covers this.
- The Content Security Policy uses a nonce per request with `strict-dynamic`. Connections are limited to the same origin.
- Images in replies are not rendered. Otherwise a manipulated reply could send conversation text to another site through an image address.
- Provider errors are replaced with fixed messages, because the original could include part of a prompt.
- Requests are validated with Zod, limited to 500 KB and to a fixed list of models.
- Detection patterns are tested against input designed to make regular expressions slow.

## Reporting a problem

Please do not open a public issue. Use **Report a vulnerability** in the repository's Security tab.
