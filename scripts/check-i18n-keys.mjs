// locale 간 key completeness 검사: 모든 locale이 같은 key 집합을 가져야 한다.
// 누락 key는 런타임에 fallback(ko)으로 조용히 가려지므로 CI에서 잡는다.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const localesRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'app',
  'locales',
);

function flattenKeys(obj, prefix = '') {
  return Object.entries(obj).flatMap(([key, value]) => {
    const full = prefix ? `${prefix}.${key}` : key;
    return value && typeof value === 'object'
      ? flattenKeys(value, full)
      : [full];
  });
}

const locales = (await readdir(localesRoot, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const keysByLocale = new Map();
for (const locale of locales) {
  const dir = path.join(localesRoot, locale);
  const files = (await readdir(dir)).filter((file) => file.endsWith('.json'));
  const keys = new Set();
  for (const file of files) {
    const namespace = path.basename(file, '.json');
    const json = JSON.parse(await readFile(path.join(dir, file), 'utf8'));
    for (const key of flattenKeys(json)) keys.add(`${namespace}:${key}`);
  }
  keysByLocale.set(locale, keys);
}

const allKeys = new Set([...keysByLocale.values()].flatMap((set) => [...set]));
const problems = [];
for (const [locale, keys] of keysByLocale) {
  for (const key of allKeys) {
    if (!keys.has(key)) problems.push(`${locale}: missing '${key}'`);
  }
}

if (problems.length > 0) {
  console.error('i18n key completeness failed:\n');
  console.error(problems.map((p) => `- ${p}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(
    `i18n keys complete (${locales.length} locales, ${allKeys.size} keys).`,
  );
}
