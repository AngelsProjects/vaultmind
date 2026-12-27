import { SECRET_RULES, type SecretRule } from './rules';

export interface SecretMatch {
  id: string;
  label: string;
  start: number;
  end: number;
}

export type Segment =
  | { kind: 'text'; text: string }
  | { kind: 'secret'; placeholder: string; label: string };

/** Secret value to placeholder. Lives in memory only and is dropped with the conversation. */
export type Vault = ReadonlyMap<string, string>;

export interface Redaction {
  /** The only version of the text that may leave the browser. */
  text: string;
  segments: Segment[];
  /** Different secrets, however many times each one appears. */
  secretCount: number;
  vault: Vault;
}

/** Short or word-like values would mask innocent text when searched for literally. */
const isDistinctive = (value: string) =>
  value.length >= 12 || (value.length >= 8 && /\d/.test(value));

function secretRange(
  rule: SecretRule,
  match: RegExpExecArray,
): [number, number] | undefined {
  const group = match.findIndex((text, i) => i > 0 && text !== undefined);
  const range = match.indices?.[Math.max(group, 0)];
  if (!range || range[0] === range[1]) return undefined;
  const value = match.input.slice(...range);
  return rule.accept && !rule.accept(value, match[0]) ? undefined : range;
}

/** Overlapping matches become one, so no fragment of either secret survives. */
function mergeOverlaps(matches: SecretMatch[]): SecretMatch[] {
  const priority = (m: SecretMatch) =>
    SECRET_RULES.findIndex((rule) => rule.id === m.id);
  const merged: SecretMatch[] = [];

  for (const match of matches.toSorted((a, b) => a.start - b.start)) {
    const last = merged.at(-1);
    if (!last || match.start >= last.end) {
      merged.push(match);
      continue;
    }
    const named = priority(match) < priority(last) ? match : last;
    merged[merged.length - 1] = {
      id: named.id,
      label: named.label,
      start: last.start,
      end: Math.max(last.end, match.end),
    };
  }
  return merged;
}

function detectOnce(text: string): SecretMatch[] {
  const matches = SECRET_RULES.flatMap((rule) =>
    Array.from(text.matchAll(rule.pattern)).flatMap((match) => {
      const range = secretRange(rule, match);
      return range
        ? [{ id: rule.id, label: rule.label, start: range[0], end: range[1] }]
        : [];
    }),
  );
  return mergeOverlaps(matches);
}

/** Same length, so positions still refer to the original text. */
function blankOut(text: string, matches: SecretMatch[]): string {
  const parts: string[] = [];
  let cursor = 0;
  for (const { start, end } of matches) {
    parts.push(text.slice(cursor, start), ' '.repeat(end - start));
    cursor = end;
  }
  return parts.join('') + text.slice(cursor);
}

/** Looks again after each pass: removing one token can expose another glued to it. */
export function detectSecrets(text: string): SecretMatch[] {
  let found: SecretMatch[] = [];
  let remaining = text;
  while (true) {
    const next = detectOnce(remaining);
    if (next.length === 0) return found;
    found = mergeOverlaps([...found, ...next]);
    const blanked = blankOut(text, found);
    if (blanked === remaining) return found;
    remaining = blanked;
  }
}

/** Finds other copies of secrets already identified, whatever surrounds them. */
function findKnownSecrets(
  text: string,
  known: ReadonlyMap<string, { id: string; label: string }>,
): SecretMatch[] {
  const matches: SecretMatch[] = [];
  for (const [value, { id, label }] of known) {
    if (!isDistinctive(value)) continue;
    let start = text.indexOf(value);
    while (start !== -1) {
      const end = start + value.length;
      matches.push({ id, label, start, end });
      start = text.indexOf(value, end);
    }
  }
  return matches;
}

const idOf = (placeholder: string) => placeholder.replace(/^\[|_\d+\]$/g, '');

const numberOf = (placeholder: string) =>
  Number(/_(\d+)\]$/.exec(placeholder)?.[1]);

const labelOf = (id: string) =>
  SECRET_RULES.find((rule) => rule.id === id)?.label ?? 'Secret';

/**
 * Replaces every secret with a stable placeholder. The same value keeps the same
 * placeholder for as long as the returned vault is passed back in, so a model can
 * still tell two credentials apart.
 */
export function redact(text: string, vault: Vault = new Map()): Redaction {
  const known = new Map<string, { id: string; label: string }>();
  for (const [value, placeholder] of vault) {
    const id = idOf(placeholder);
    known.set(value, { id, label: labelOf(id) });
  }

  const learn = (found: SecretMatch[]) => {
    for (const { id, label, start, end } of found) {
      const value = text.slice(start, end);
      if (!known.has(value)) known.set(value, { id, label });
    }
  };

  // The intact text goes first: a known secret may be only the start of a longer one.
  // Masking can then expose another secret, so repeat until nothing is left.
  let matches: SecretMatch[] = [];
  let remaining = text;
  while (true) {
    const detected = detectSecrets(remaining);
    learn(detected);
    matches = mergeOverlaps([
      ...matches,
      ...detected,
      ...findKnownSecrets(text, known),
    ]);
    const blanked = blankOut(text, matches);
    if (blanked === remaining) break;
    remaining = blanked;
  }

  const nextVault = new Map(vault);
  // Also skips numbers already written in the text, so nothing else is mistaken for them.
  const lastNumber = new Map<string, number>();
  const taken = text.match(/\[[A-Z][A-Z_]*_\d{1,6}\]/g) ?? [];
  for (const placeholder of [...vault.values(), ...taken]) {
    const id = idOf(placeholder);
    lastNumber.set(id, Math.max(lastNumber.get(id) ?? 0, numberOf(placeholder)));
  }
  const segments: Segment[] = [];
  let cursor = 0;

  for (const { id, label, start, end } of matches) {
    const value = text.slice(start, end);
    let placeholder = nextVault.get(value);
    if (!placeholder) {
      const number = (lastNumber.get(id) ?? 0) + 1;
      lastNumber.set(id, number);
      placeholder = `[${id}_${number}]`;
      nextVault.set(value, placeholder);
    }
    if (start > cursor) {
      segments.push({ kind: 'text', text: text.slice(cursor, start) });
    }
    segments.push({ kind: 'secret', placeholder, label });
    cursor = end;
  }
  if (cursor < text.length) {
    segments.push({ kind: 'text', text: text.slice(cursor) });
  }

  return {
    text: segments
      .map((s) => (s.kind === 'text' ? s.text : s.placeholder))
      .join(''),
    segments,
    secretCount: new Set(
      segments.flatMap((s) => (s.kind === 'secret' ? [s.placeholder] : [])),
    ).size,
    vault: nextVault,
  };
}
