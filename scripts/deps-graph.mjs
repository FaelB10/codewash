// Prints the dependency graph of src/ (relative imports only) as a Mermaid diagram.
// Usage: npm run deps:graph   (paste the output in docs/DEBT.md §1)
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname, relative, extname } from 'node:path';
import assert from 'node:assert';

const SRC = 'src';
const isSource = (f) => /\.(js|jsx)$/.test(f) && !/\.test\./.test(f);
const files = readdirSync(SRC, { recursive: true })
  .map((f) => join(SRC, f).replaceAll('\\', '/'))
  .filter(isSource);

const resolve = (from, spec) => {
  const base = join(dirname(from), spec).replaceAll('\\', '/');
  return [base, `${base}.js`, `${base}.jsx`, `${base}/index.js`].find(
    (p) => existsSync(p) && extname(p),
  );
};
const id = (f) =>
  relative(SRC, f)
    .replaceAll('\\', '/')
    .replace(/\.(js|jsx)$/, '');

const edges = [];
for (const file of files) {
  const code = readFileSync(file, 'utf8');
  for (const [, spec] of code.matchAll(
    /(?:import|from)\s*['"](\.[^'"]+)['"]/g,
  )) {
    const target = resolve(file, spec);
    if (target && isSource(target)) edges.push([id(file), id(target)]);
  }
}

assert(
  edges.length > 0,
  'no dependency found: is the script run from the repo root?',
);
const safe = (s) => s.replace(/[^\w]/g, '_');
console.log('graph LR');
for (const [a, b] of edges)
  console.log(`    ${safe(a)}[${a}] --> ${safe(b)}[${b}]`);
