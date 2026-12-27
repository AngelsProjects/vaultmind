import { describe, expect, it } from 'vitest';
import { EXAMPLE_PROMPT, FAKE } from './fixtures';
import { detectSecrets, redact } from './redact';

const ids = (text: string) => detectSecrets(text).map((m) => m.id);

describe('detectSecrets', () => {
  it.each([
    ['OPENAI_KEY', FAKE.openai],
    ['OPENAI_KEY', FAKE.openaiLegacy],
    ['OPENROUTER_KEY', FAKE.openrouter],
    ['ANTHROPIC_KEY', FAKE.anthropic],
    ['GITHUB_TOKEN', FAKE.github],
    ['GITHUB_TOKEN', FAKE.githubFineGrained],
    ['GITLAB_TOKEN', FAKE.gitlab],
    ['AWS_ACCESS_KEY', FAKE.aws],
    ['GOOGLE_KEY', FAKE.google],
    ['STRIPE_KEY', FAKE.stripe],
    ['SLACK_TOKEN', FAKE.slack],
    ['SLACK_WEBHOOK', FAKE.slackWebhook],
    ['NPM_TOKEN', FAKE.npm],
    ['SENDGRID_KEY', FAKE.sendgrid],
    ['JWT', FAKE.jwt],
    ['PRIVATE_KEY', FAKE.privateKey],
  ])('finds the whole %s, and only that', (id, secret) => {
    const text = `before ${secret} after`;
    expect(detectSecrets(text)).toEqual([
      expect.objectContaining({ id, start: 7, end: 7 + secret.length }),
    ]);
  });

  it.each([
    ['.env line', 'DB_PASSWORD=correcthorsebattery', 'correcthorsebattery'],
    ['quoted with spaces', 'password: "correct horse battery"', 'correct horse battery'],
    ['JSON', '{"api_key": "abc123abc123"}', 'abc123abc123'],
    ['JSON inside a string', '"{\\"token\\":\\"abc123abc123\\"}"', 'abc123abc123'],
    ['escaped quote inside the value', 'secret = "abc\\"123xyz"', 'abc\\"123xyz'],
    ['prose', `the password is ${FAKE.password}`, FAKE.password],
    ['AWS secret key', `aws_secret_access_key = ${'aB3/'.repeat(10)}`, 'aB3/'.repeat(10)],
    ['connection string', 'redis://:s3cr3tpw@cache:6379', 's3cr3tpw'],
    ['URL password with an @', 'mysql://root:p@ss1@db/app', 'p@ss1'],
    ['.env value with delimiters', 'DB_PASSWORD=S3cr3t,Pa;ss\\w0"rd', 'S3cr3t,Pa;ss\\w0"rd'],
    ['.env value with a quote inside', "DB_PASSWORD=ab'cd ef1234", "ab'cd ef1234"],
    ['.env value like a call', 'export DB_PASSWORD=Summer(2024)!', 'Summer(2024)!'],
    ['.env value with spaces', 'DB_PASSWORD=correct horse battery # prod', 'correct horse battery'],
    ['.env value like a variable', 'DB_PASS=$tr0ngPa55word', '$tr0ngPa55word'],
    ['.env hash', 'PASSWORD_HASH=$2b$10$abcdefghijkl', '$2b$10$abcdefghijkl'],
    ['.env fallback', 'API_TOKEN=${API_TOKEN:-hunter2hunter2}', '${API_TOKEN:-hunter2hunter2}'],
    ['.env secret key base', 'SECRET_KEY_BASE=abc123abc123abc', 'abc123abc123abc'],
    ['.env followed by a command', 'TOKEN="abc123abc" node app.js', 'abc123abc'],
    ['quoted with a leading %', 'password: "%Gx93kd!aa"', '%Gx93kd!aa'],
    ['typed constant', 'const password: string = "hunter2hunter2";', 'hunter2hunter2'],
    ['Python annotation', 'password: str = "hunter2hunter2"', 'hunter2hunter2'],
    ['fallback', "const secret = process.env.JWT_SECRET || 'hunter2hunter2';", 'hunter2hunter2'],
    ['default argument', 'os.getenv("DB_PASSWORD", "hunter2hunter2")', 'hunter2hunter2'],
    ['index access', 'config["password"] = "hunter2hunter2"', 'hunter2hunter2'],
    ['comparison', 'if password == "hunter2hunter2":', 'hunter2hunter2'],
    ['short key name', "{ pass: 'hunter2hunter2' }", 'hunter2hunter2'],
    ['PHP array', "'password' => 'hunter2hunter2'", 'hunter2hunter2'],
    ['YAML without digits', 'password: correcthorsebattery', 'correcthorsebattery'],
    ['escaped JSON with a backslash', '{\\"password\\":\\"p4ss\\\\word12\\"}', 'p4ss\\\\word12'],
    ['letters only, mixed case', 'password: SuperSecretPass', 'SuperSecretPass'],
    ['letters only, end of sentence', 'password: SuperSecretPass!', 'SuperSecretPass!'],
    ['.env line with no-break spaces', '\u00a0DB_PASSWORD=ab,cd1234\u00a0', 'ab,cd1234'],
    ['value shaped like a call', 'password: Summer(2024)', 'Summer(2024'],
    ['assignment inside a call', 'token = login(password=abc12345)', 'login(password=abc12345'],
    ['numeric URL password', 'postgres://admin:12345@db/x', '12345'],
    ['URL after one with a port', 'http://a:8080/x,postgres://u:s3cr3tpw@db', 's3cr3tpw'],
    ['text glued to a placeholder', 'password=[SECRET_1]hunter22', '[SECRET_1]hunter22'],
    ['bare value with a comma', 'login with password=S3cr3t,Pa55 now', 'S3cr3t,Pa55'],
    ['percent-encoded URL', 'postgres://admin:%23Secret99@db:5432/x', '%23Secret99'],
    ['URL user with an @', 'smtp://me@gmail.com:hunter2xyz@smtp.gmail.com:587', 'hunter2xyz'],
    ['URL password with a slash', 'postgres://admin:pa/ss1234@db/x', 'pa/ss1234'],
    ['curl -u', ['curl', '-u admin:hunter2hunter2 https://x'].join(' '), 'hunter2hunter2'],
    ['basic auth', 'Authorization: Basic YWRtaW46aHVudGVyMg==', 'YWRtaW46aHVudGVyMg=='],
    ['bearer header', 'Authorization: Bearer abcdef1234567890', 'abcdef1234567890'],
  ])('finds the value in: %s', (_name, text, value) => {
    const found = detectSecrets(text).map((m) => text.slice(m.start, m.end));
    expect(found).toEqual([value]);
  });

  it.each([
    'const apiKey = process.env.API_KEY_V2;',
    'password: string;',
    'interface A { token: Promise<string>; secret: string[] }',
    'const token = getToken(user2);',
    'API_KEY=${API_KEY_V2}',
    'api_key: <your-key-1>',
    'Send it as a bearer token in the header.',
    'Reset your password: click the link.',
    'See https://example.com:8080/docs and mail a@b.co',
    'The token is expired.',
    'function login(user: string, password: string) {',
    'tokens.map(token => token.value)',
    'if (token===undefined) {',
    'token: string|null',
    'return {token: user.token}',
    'The token is expired!',
    'API_KEY=\nDB_HOST=localhost',
    'secret:\n  name: database1',
    'password: ${{ secrets.DB_PASSWORD }}',
    'postgres://admin:${DB_PASSWORD}@db/x',
    'https://example.com:8080/docs?mail=a@b.co',
    'docker run -u 1000:1000 app',
    'const bypass = compute1;',
    'commit 2f587e4a1b9c3d5e7f60718293a4b5c6d7e8f901',
  ])('leaves alone: %s', (text) => {
    expect(ids(text)).toEqual([]);
  });

  it('masks a private key that was cut off before its END line', () => {
    const cut = FAKE.privateKey.slice(0, 100);
    expect(redact(`key: ${cut}`).text).toBe('key: [PRIVATE_KEY_1]');
  });

  it('stays fast on input built to cause backtracking', () => {
    const hostile = [
      'eyJ'.repeat(30_000),
      '-eyJaaaaaaaa'.repeat(16_000),
      'a://:b'.repeat(16_000),
      'PASSWORD_'.repeat(12_000),
      'password: '.repeat(10_000),
      'token\\"'.repeat(12_000),
      ' -u a:'.repeat(16_000),
      ' '.repeat(100_000),
      '\r'.repeat(480_000),
      '\u00a0'.repeat(480_000),
      '\u2028'.repeat(480_000),
      `password: ${'('.repeat(480_000)}x`,
      `password: a1${';'.repeat(480_000)}x`,
      'password'.repeat(12_000),
      'a://:'.repeat(20_000),
      '-----BEGIN PRIVATE KEY-----'.repeat(4_000),
      `password="${'\\'.repeat(100_000)}`,
      `bearer ${'a'.repeat(100_000)}`,
    ];
    const start = performance.now();
    hostile.forEach(detectSecrets);
    expect(performance.now() - start).toBeLessThan(1_500);
  });
});

describe('redact', () => {
  it('leaves no secret in the example, and keeps the context readable', () => {
    const { text, secretCount } = redact(EXAMPLE_PROMPT);
    for (const secret of [FAKE.password, FAKE.github, FAKE.aws, FAKE.jwt]) {
      expect(text).not.toContain(secret);
    }
    expect(secretCount).toBe(4);
    expect(text).toContain('postgres://admin:[URL_PASSWORD_1]@db.internal:5432');
    expect(text).toContain('It worked yesterday with [GITHUB_TOKEN_1].');
  });

  it('produces text that needs no further redaction', () => {
    const everything = [
      ...Object.values(FAKE).map((s) => `password=${s}`),
      ...Object.values(FAKE).map((s) => `token: "${s}"`),
      `Bearer ${FAKE.openai}`,
      EXAMPLE_PROMPT,
    ].join('\n');
    const once = redact(everything).text;
    expect(detectSecrets(once)).toEqual([]);
    expect(redact(once).text).toBe(once);
  });

  it('masks the union of overlapping matches', () => {
    const { text } = redact(`password=prefix.${FAKE.github}.suffix9`);
    expect(text).toBe('password=[GITHUB_TOKEN_1]');
  });

  it('reuses a placeholder for the same value and numbers different ones', () => {
    const first = redact(`${FAKE.github} ${FAKE.githubFineGrained}`);
    expect(first.text).toBe('[GITHUB_TOKEN_1] [GITHUB_TOKEN_2]');
    const second = redact(FAKE.githubFineGrained, first.vault);
    expect(second.text).toBe('[GITHUB_TOKEN_2]');
  });

  it('recognises a known password later, without the word "password" near it', () => {
    const { vault } = redact(`password=${FAKE.password}`);
    expect(redact(`I typed ${FAKE.password}!`, vault).text).toBe(
      'I typed [SECRET_1]!',
    );
  });

  it('masks two tokens glued together in one pass', () => {
    const { text } = redact(FAKE.aws + FAKE.github);
    expect(detectSecrets(text)).toEqual([]);
    expect(text).not.toContain(FAKE.github);
  });

  it('masks a token that only a known secret was hiding', () => {
    const { vault } = redact(FAKE.google);
    const { text } = redact(`${FAKE.openaiLegacy}${FAKE.google}${FAKE.github}`, vault);
    expect(detectSecrets(text)).toEqual([]);
  });

  it.each([
    ['password', (known: string) => `password=${known}-XyzTail`, 'XyzTail'],
    ['bearer token', (known: string) => `Bearer ${known}.LongerTailOfToken`, 'LongerTail'],
  ])('masks a whole %s that starts with a known secret', (_name, write, tail) => {
    const { vault } = redact('password=abc12345');
    expect(redact(write('abc12345'), vault).text).not.toContain(tail);
  });

  it('does not reuse a placeholder already written in the text', () => {
    expect(redact(`[GITHUB_TOKEN_1] ${FAKE.github}`).text).toBe(
      '[GITHUB_TOKEN_1] [GITHUB_TOKEN_2]',
    );
  });

  it('masks thousands of different secrets quickly', () => {
    const lines = Array.from({ length: 5_000 }, (_, i) => `token=abc${i}xyz${i}`);
    const start = performance.now();
    expect(redact(lines.join('\n')).secretCount).toBe(5_000);
    expect(performance.now() - start).toBeLessThan(1_000);
  });

  it('does not change the vault it was given', () => {
    const vault = new Map<string, string>();
    redact(FAKE.github, vault);
    expect(vault.size).toBe(0);
  });

  it('returns clean text untouched', () => {
    expect(redact('Hello').segments).toEqual([{ kind: 'text', text: 'Hello' }]);
  });
});
