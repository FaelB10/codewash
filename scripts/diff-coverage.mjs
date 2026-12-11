// Coverage of the lines added since a commit (default: 1b59c4b, the code we received), split into
// new files and files that already existed. Reads coverage/coverage-final.json: run `npm run coverage` first.
// Usage: npm run coverage:diff [-- <commit>]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { relative, sep } from 'node:path';

const base = process.argv[2] || '1b59c4b';
const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64e6 });
const coverage = JSON.parse(
  readFileSync('coverage/coverage-final.json', 'utf8'),
);

// file -> { line: covered? }, only for lines that hold a statement
const covered = {};
for (const [file, { statementMap, s }] of Object.entries(coverage)) {
  const lines = (covered[relative('.', file).split(sep).join('/')] = {});
  for (const [id, loc] of Object.entries(statementMap))
    for (let l = loc.start.line; l <= loc.end.line; l++)
      lines[l] = lines[l] || s[id] > 0;
}

const newFiles = new Set(
  git('diff', '--name-only', '--diff-filter=A', base, 'HEAD', '--', 'src')
    .split('\n')
    .filter(Boolean),
);
const count = { 'new files': [0, 0], 'changed files': [0, 0] };
let file;
for (const line of git('diff', '-U0', base, 'HEAD', '--', 'src').split('\n')) {
  if (line.startsWith('+++ '))
    file = line === '+++ /dev/null' ? null : line.slice(6);
  const hunk = line.match(/^@@ .*\+(\d+)(?:,(\d+))? @@/);
  if (!hunk || !file || file.includes('.test.') || !covered[file]) continue;
  const c = count[newFiles.has(file) ? 'new files' : 'changed files'];
  const start = Number(hunk[1]);
  for (let l = start; l < start + Number(hunk[2] ?? 1); l++)
    if (l in covered[file]) {
      c[1]++;
      if (covered[file][l]) c[0]++;
    }
}
for (const [kind, [hit, total]] of Object.entries(count))
  console.log(
    `Lines added in ${kind} since ${base}: ${hit}/${total} covered (${((hit / total) * 100).toFixed(1)} %)`,
  );
