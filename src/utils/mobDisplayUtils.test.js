// Characterization tests: freeze the CURRENT behavior of mobDisplayUtils.js.
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AURA_ADJECTIVES,
  getRandomAura,
  generateMobWithAura,
} from './mobDisplayUtils';

const AURAS = [
  'rainbow',
  'frost',
  'shadow',
  'lava',
  'gradient',
  'sparkle',
  'plasma',
  'nature',
];

afterEach(() => vi.restoreAllMocks());

describe('getRandomAura', () => {
  it('picks among the 8 auras, in this order', () => {
    AURAS.forEach((aura, i) => {
      vi.spyOn(Math, 'random').mockReturnValueOnce(i / AURAS.length);
      expect(getRandomAura()).toBe(aura);
    });
  });

  it('every aura has a display adjective', () => {
    expect(Object.keys(AURA_ADJECTIVES).sort()).toEqual([...AURAS].sort());
  });
});

describe('generateMobWithAura', () => {
  it('prefixes the mob name with the aura adjective', () => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(1 / AURAS.length); // frost
    expect(generateMobWithAura('Zombie', 'z.png')).toEqual({
      mobName: 'Zombie',
      mobSrc: 'z.png',
      aura: 'frost',
      displayName: 'Frozen Zombie',
    });
  });
});
