// Guards the asset paths of gameData: a renamed or converted file (GIF -> WebP, DEBT-15) must not break an image.
import { readFileSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const source = readFileSync('src/constants/gameData.js', 'utf8');
const paths = [...source.matchAll(/'(assets\/[^']+\.\w+)'/g)].map((m) => m[1]);
const missing = paths.filter((p) => !existsSync(`public/${p}`));

describe('gameData asset paths', () => {
  it('finds the asset paths', () => {
    expect(paths.length).toBeGreaterThan(200);
  });

  it('every asset path points to an existing file (DEBT-12: theme logos and card backs)', () => {
    expect(missing).toEqual([]);
  });

  it('no animated GIF over 1 MB is left (DEBT-15)', () => {
    const gifs = paths.filter((p) => p.endsWith('.gif'));
    const heavy = gifs.filter(
      (p) =>
        existsSync(`public/${p}`) &&
        readFileSync(`public/${p}`).length > 1048576,
    );
    expect(heavy).toEqual([]);
  });
});
