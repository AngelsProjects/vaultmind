export interface SecretRule {
  /** Prefix of the placeholder, e.g. GITHUB_TOKEN becomes [GITHUB_TOKEN_1]. */
  id: string;
  label: string;
  /**
   * Must carry the `g` and `d` flags, and stay fast on hostile input. When the pattern has capture groups, only
   * the group that matched is the secret; the rest is context that stays readable.
   */
  pattern: RegExp;
  accept?: (value: string, match: string) => boolean;
}

const PLACEHOLDER = /^\[[A-Z][A-Z_]*_\d+\]?$/;

/** The whole value points at a secret stored elsewhere: ${TOKEN}, <token>, process.env.TOKEN. */
const REFERENCE =
  /^(?:\$\{?[A-Z_][A-Z0-9_]*\}?|\$\{\w+\}|\$?\{\{[^{}]*\}\}|\$\([^()]*\)|<[^<>]+>|%\w+%|(?:process\.env|import\.meta\.env|os\.environ|os\.getenv)\b[\w.[\]()"']*)$/;

/** getToken(user), Promise<string>, tokens[0]. Digits in the name suggest a password instead. */
const CALL_OR_TYPE =
  /^[A-Za-z_$.]+(?:\((?:[A-Za-z_$'"][\w$.,:'"-]*)?|<[\w$.,<>|[\]]*|\[[\w$.'"]*)$/;

/** Walks back by hand: a regular expression for this is quadratic on long runs. */
function trimEnd(value: string, characters: string): string {
  let end = value.length;
  while (end > 0 && characters.includes(value.charAt(end - 1))) end--;
  return value.slice(0, end);
}

const isReference = (value: string) =>
  PLACEHOLDER.test(trimEnd(value, ';,.)}')) ||
  REFERENCE.test(trimEnd(value, ';,'));

const isLiteral = (value: string) => /\S/.test(value) && !isReference(value);

/** Unquoted text after a keyword may be code or prose, so it has to look like a secret. */
function looksLikeBareSecret(value: string, match: string): boolean {
  if (isReference(value) || CALL_OR_TYPE.test(trimEnd(value, ';,)]}'))) {
    return false;
  }
  const core = trimEnd(value, '.!?:,;()[]{}<>"\'`');
  if (core.length < 6) return false;
  if (/[\d!@#$%^*~+]/.test(core)) return true;
  const isProse = /\bis\s+$/i.test(match.slice(0, match.lastIndexOf(value)));
  if (isProse) return false;
  const isMixedCase = /[a-z]/.test(core) && /[A-Z]/.test(core);
  return isMixedCase
    ? core === trimEnd(value, '.!?:') && /^[A-Za-z_-]{8,}$/.test(core)
    : /^[a-z_-]{12,}$/.test(core);
}

const KEYWORD = String.raw`(?:api[_-]?key|(?:secret|access|private|account|encryption|signing)[_-]?key(?:[_-]base)?|passphrase|passwd|password|pwd|(?<![a-z])pass|secret|token)`;
const GAP = String.raw`[^\S\n]{0,5}`;
/** What may close the keyword itself: "password", \"password\", config["password"]. */
const KEY_END = String.raw`\\{0,7}["'${'`'}]?[)\]]?`;
const QUOTED = [
  String.raw`\\{1,7}"([^"\n]{4,}?)\\{1,7}"`,
  String.raw`"((?:\\.|[^"\\\n]){4,})"`,
  String.raw`'((?:\\.|[^'\\\n]){4,})'`,
  '`([^`\\n]{4,})`',
].join('|');

/** Ordered from most to least specific: on overlap, the first rule names the secret. */
export const SECRET_RULES: readonly SecretRule[] = [
  {
    id: 'PRIVATE_KEY',
    label: 'Private key',
    // A block with no END line is masked to the end of the text.
    pattern:
      /-----BEGIN[ A-Z0-9]{0,30}PRIVATE KEY(?: BLOCK)?-----[\s\S]*?(?:-----END[ A-Z0-9]{0,30}PRIVATE KEY(?: BLOCK)?-----|$)/dg,
  },
  {
    id: 'OPENROUTER_KEY',
    label: 'OpenRouter key',
    pattern: /\bsk-or-[\w-]{16,}/dg,
  },
  {
    id: 'ANTHROPIC_KEY',
    label: 'Anthropic key',
    pattern: /\bsk-ant-[\w-]{16,}/dg,
  },
  {
    id: 'OPENAI_KEY',
    label: 'OpenAI key',
    pattern: /\bsk-(?:(?:proj|svcacct|admin)-[\w-]{16,}|[A-Za-z0-9]{20,})/dg,
  },
  {
    id: 'GITHUB_TOKEN',
    label: 'GitHub token',
    pattern: /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_\w{22,})/dg,
  },
  {
    id: 'GITLAB_TOKEN',
    label: 'GitLab token',
    pattern: /\bglpat-[\w-]{20,}/dg,
  },
  {
    id: 'AWS_ACCESS_KEY',
    label: 'AWS access key ID',
    pattern: /\b(?:AKIA|ASIA)[0-9A-Z]{16}(?![0-9A-Z])/dg,
  },
  {
    id: 'GOOGLE_KEY',
    label: 'Google API key',
    pattern: /\bAIza[\w-]{35,}/dg,
  },
  {
    id: 'STRIPE_KEY',
    label: 'Stripe key',
    pattern: /\b(?:[sr]k_(?:live|test)|whsec)_[A-Za-z0-9]{16,}/dg,
  },
  {
    id: 'SLACK_TOKEN',
    label: 'Slack token',
    pattern: /\bxox[a-z]-[A-Za-z0-9-]{10,}/dg,
  },
  {
    id: 'SLACK_WEBHOOK',
    label: 'Slack webhook',
    pattern: /https:\/\/hooks\.slack\.com\/services\/[\w/]{20,}/dg,
  },
  {
    id: 'NPM_TOKEN',
    label: 'npm token',
    pattern: /\bnpm_[A-Za-z0-9]{36,}/dg,
  },
  {
    id: 'SENDGRID_KEY',
    label: 'SendGrid key',
    pattern: /\bSG\.[\w-]{16,}\.[\w-]{16,}/dg,
  },
  {
    id: 'JWT',
    label: 'JSON Web Token',
    pattern: /\beyJ[\w-]{8,2000}\.eyJ[\w-]{8,}(?:\.[\w-]*)?/dg,
  },
  {
    id: 'URL_PASSWORD',
    label: 'Password in a URL',
    // Greedy up to the last @, so passwords containing @ or / are covered.
    // Skips host:8080/path, where the number is a port.
    pattern:
      /\b[a-z][a-z0-9+.-]{1,20}:\/\/[^\s:/]{0,256}:(?!\d{1,5}[/?#])([^\s"'`<>]{1,1024})@/dgi,
    accept: isLiteral,
  },
  {
    id: 'BASIC_AUTH',
    label: 'Basic auth credentials',
    pattern:
      /\bauthorization["']?\s{0,5}[:=]\s{0,5}["']?basic\s{1,5}([\w+/-]{6,}={0,2})/dgi,
  },
  {
    id: 'CURL_PASSWORD',
    label: 'Password in a command',
    pattern: /\s(?:-u|--user)[ =]{1,3}["']?[^\s:"']{1,256}:([^\s"']+)/dg,
    accept: (value) => isLiteral(value) && !/^\d+$/.test(value),
  },
  {
    id: 'BEARER_TOKEN',
    label: 'Bearer token',
    pattern: /\bbearer\s{1,5}([\w.~+/-]{16,}=*)/dgi,
    accept: (value) => /\d/.test(value),
  },
  {
    id: 'SECRET',
    label: 'Password or secret',
    // A .env line: the value runs to the end of the line, whatever it contains.
    pattern:
      /^[^\S\r\n\u2028\u2029]*(?:export[^\S\r\n\u2028\u2029]+)?[A-Z0-9_]*(?:API_?KEY|(?:SECRET|ACCESS|PRIVATE|ACCOUNT|ENCRYPTION|SIGNING)_?KEY|PASSPHRASE|PASSWD|PASSWORD|PWD|PASS|SECRET|TOKEN)(?:_(?:BASE|HASH|PROD|PRODUCTION|DEV|STAGING|TEST|LIVE|V?\d+))?=(?:"([^"\r\n]+)"|'([^'\r\n]+)'|((?!["'])[^\s](?:[^\r\n]*?[^\s])??)(?=[^\S\r\n\u2028\u2029]*(?:$|[^\S\r\n\u2028\u2029]#)))/dgm,
    accept: (value) => value.length >= 4 && isLiteral(value),
  },
  {
    id: 'SECRET',
    label: 'Password or secret',
    // A quoted value, after an optional type (`password: string = "…"`) or as a fallback (`|| "…"`).
    pattern: new RegExp(
      `${KEYWORD}${KEY_END}(?:${GAP}:${GAP}[\\w.<>[\\]|]{1,40}(?=${GAP}=))?${GAP}(?:=>|:=|={1,3}|!={1,2}|:|\\|\\||\\?\\?|\\bor\\b|,|\\bis\\b)${GAP}[fbru]{0,2}(?:${QUOTED})`,
      'dgi',
    ),
    accept: (value, match) => {
      const isArgument = /,\s*[fbru]{0,2}["'`][^"'`]*["'`]$/i.test(match);
      return isLiteral(value) && (!isArgument || /[^\w\s.-]|\d/.test(value));
    },
  },
  {
    id: 'SECRET',
    label: 'Password or secret',
    // Closing punctuation is left out, so `(token=abc123)` keeps its parenthesis.
    pattern: new RegExp(
      `${KEYWORD}${KEY_END}${GAP}(?::=|={1,3}(?![>=])|:|\\bis\\b)${GAP}(?!\\\\*["'\`])(\\S*[^\\s"'\`,;)\\]}])`,
      'dgi',
    ),
    accept: looksLikeBareSecret,
  },
];
