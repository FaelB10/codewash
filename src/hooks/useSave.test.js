import { describe, it, expect, vi } from 'vitest';
import {
  getStorageKey,
  safeJsonParse,
  readProfileRaw,
  loadProfileTheme,
  loadProfileStats,
} from './useSave';
import { getDefaultStats } from '../utils/achievementUtils';

const createMemoryStorage = (initial = {}) => {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
};

describe('useSave helpers (DEBT-06, DEBT-07)', () => {
  it('getStorageKey formats profile keys', () => {
    expect(getStorageKey(1)).toBe('heroSkills_v23_p1');
    expect(getStorageKey(3)).toBe('heroSkills_v23_p3');
  });

  it('safeJsonParse returns fallback on null/empty or corrupted JSON without crashing', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(safeJsonParse(null, { a: 1 })).toEqual({ a: 1 });
    expect(safeJsonParse('{bad json', { a: 1 }, 'test')).toEqual({ a: 1 });
    expect(warnSpy).toHaveBeenCalledWith(
      'Failed to parse test:',
      expect.any(Error),
    );
    warnSpy.mockRestore();
  });

  it('readProfileRaw falls back to heroSkills_v23 for profile 1', () => {
    const storage = createMemoryStorage({
      heroSkills_v23: '{"theme":"forest"}',
    });
    expect(readProfileRaw(1, storage)).toBe('{"theme":"forest"}');
    expect(readProfileRaw(2, storage)).toBeNull();
  });

  it('loadProfileTheme returns saved theme or defaults to minecraft', () => {
    const storage = createMemoryStorage({
      heroSkills_v23_p1: '{"theme":"ocean"}',
    });
    expect(loadProfileTheme(1, storage)).toBe('ocean');
    expect(loadProfileTheme(2, storage)).toBe('minecraft');
  });

  it('loadProfileStats merges saved stats with defaults', () => {
    const storage = createMemoryStorage({
      heroSkills_v23_p1: '{"stats":{"totalDeaths":5}}',
    });
    expect(loadProfileStats(1, storage)).toEqual({
      ...getDefaultStats(),
      totalDeaths: 5,
    });
    expect(loadProfileStats(2, storage)).toEqual(getDefaultStats());
  });
});
