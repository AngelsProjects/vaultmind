# Security Policy

## Threat Model

Vaultmind is designed to protect against:

1. **Conversation Data Leakage**
   - Mitigation: Zero persistence, memory-only storage
   - Verification: No database dependencies, no browser storage APIs

2. **API Key Exposure**
   - Mitigation: Server-side only API calls, environment variables
   - Verification: Bundle analysis, E2E tests

3. **Secret Leakage in Prompts**
   - Mitigation: Regex-based detection, hard blocking
   - Verification: Unit tests for common secret patterns

4. **Rate Limit Bypass**
   - Mitigation: IP-based in-memory rate limiting
   - Verification: Integration tests

5. **XSS Attacks**
   - Mitigation: React auto-escaping, CSP headers
   - Verification: Penetration testing

6. **MITM Attacks**
   - Mitigation: HTTPS only, HSTS headers
   - Verification: Security header audits

## Security Best Practices

### For Users

- Never paste API keys, tokens, or credentials into the chat
- Review all AI-generated code before running in production
- Use a dedicated OpenRouter API key (not your main key)
- Set spending limits on your OpenRouter account
- Clear conversations regularly (click "Clear" button)
- Close the tab when done to ensure memory is freed

### For Developers

- Never commit `.env.local` to version control
- Rotate API keys immediately if exposed
- Review all dependencies for vulnerabilities (`npm audit`)
- Keep Next.js and React updated
- Monitor OpenRouter usage for anomalies
- Test secret detection patterns regularly

## Reporting Vulnerabilities

**DO NOT** open public issues for security vulnerabilities.

Email: [your-security-email]

Include:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

Response time: 48 hours

## Supported Versions

| Version | Supported |
|---------|-----------|
| 0.1.x   | ✅ Yes    |

## Known Limitations

1. **In-Memory Rate Limiting**: Resets on server restart
2. **Secret Detection**: Regex-based, may have false negatives
3. **Token Estimation**: Approximate, not exact
4. **Browser Crash Recovery**: No conversation recovery (by design)

## Security Checklist

Before deploying to production:

- [ ] Environment variables set correctly
- [ ] HTTPS enabled
- [ ] Security headers configured
- [ ] Rate limiting tested
- [ ] Secret detection tested
- [ ] API key rotation plan in place
- [ ] Monitoring configured
- [ ] Backup API key stored securely

## Incident Response

If a security incident occurs:

1. Immediately rotate all API keys
2. Review OpenRouter usage logs
3. Check for unauthorized access
4. Update dependencies if vulnerability found
5. Notify users if data may be affected (though no data is persisted)