/**
 * Invented credentials, assembled at runtime so that no complete token appears in
 * the source and secret scanners stay quiet.
 */
const LETTERS = 'aB3dE5gH7jK9mN1pQ2rS4tU6vW8xY0zA';
const fill = (length: number) => LETTERS.repeat(4).slice(0, length);

export const FAKE = {
  openai: ['sk', 'proj', fill(48)].join('-'),
  openaiLegacy: ['sk', fill(48)].join('-'),
  openrouter: ['sk', 'or', 'v1', fill(64)].join('-'),
  anthropic: ['sk', 'ant', 'api03', fill(80)].join('-'),
  github: ['ghp', fill(36)].join('_'),
  githubFineGrained: ['github', 'pat', fill(22), fill(59)].join('_'),
  gitlab: ['glpat', fill(20)].join('-'),
  aws: ['AKIA', 'Q7X2M9P4K8T3W6Z1'].join(''),
  google: ['AIza', fill(35)].join(''),
  stripe: ['sk', 'live', fill(24)].join('_'),
  slack: ['xoxb', '123456789012', fill(24)].join('-'),
  slackWebhook: ['https://hooks.slack.com', 'services', 'T000', 'B000', fill(24)].join('/'),
  npm: ['npm', fill(36)].join('_'),
  sendgrid: ['SG', fill(22), fill(43)].join('.'),
  jwt: [`eyJ${fill(17)}`, `eyJ${fill(40)}`, fill(43)].join('.'),
  privateKey: [
    '-----BEGIN RSA PRIVATE KEY-----',
    fill(64),
    fill(64),
    '-----END RSA PRIVATE KEY-----',
  ].join('\n'),
  password: ['Tr0ub4dor', '3'].join('&'),
} as const;

export const EXAMPLE_PROMPT = `Why does this deploy fail with "authentication failed"?

DATABASE_URL=postgres://admin:${FAKE.password}@db.internal:5432/shop
GITHUB_TOKEN=${FAKE.github}
AWS_ACCESS_KEY_ID=${FAKE.aws}

curl -H "Authorization: Bearer ${FAKE.jwt}" https://api.internal/health

It worked yesterday with ${FAKE.github}.`;
