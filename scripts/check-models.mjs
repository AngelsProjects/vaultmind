// Fails when a model offered in the app is missing from, or about to leave, OpenRouter.
import { readFile } from 'node:fs/promises';

const source = await readFile(
  new URL('../lib/chat/models.ts', import.meta.url),
  'utf8',
);
const offered = [...source.matchAll(/\bid: '([^']+)'/g)].map(([, id]) => id);

const response = await fetch('https://openrouter.ai/api/v1/models');
if (!response.ok) throw new Error(`OpenRouter answered ${response.status}`);
const { data } = await response.json();
const catalog = new Map(data.map((model) => [model.id, model]));

const problems = offered.flatMap((id) => {
  const model = catalog.get(id);
  if (!model) return [`${id}: not in the catalog`];
  return model.expiration_date
    ? [`${id}: retires on ${model.expiration_date}`]
    : [];
});

console.log(`${offered.length} models checked, ${problems.length} problems`);
problems.forEach((problem) => console.log(`- ${problem}`));
process.exitCode = offered.length === 0 || problems.length > 0 ? 1 : 0;
