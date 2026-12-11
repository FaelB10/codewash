// Characterization tests: they freeze the CURRENT behavior of achievementUtils.js (DEBT-02).
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getDefaultStats,
  isAchievementUnlocked,
  getCurrentTier,
  getNextTier,
  getTierProgress,
  getNewlyUnlockedAchievements,
  getNewTierAchievements,
  addUniqueToArray,
  recordLoginDate,
  getAchievementDisplayName,
} from './achievementUtils';

const SKILL_IDS = [
  'reading',
  'math',
  'writing',
  'cleaning',
  'memory',
  'patterns',
];
const skillsAt = (level) =>
  Object.fromEntries(SKILL_IDS.map((id) => [id, { level }]));
const stats = (overrides = {}) => ({ ...getDefaultStats(), ...overrides });

afterEach(() => vi.useRealTimers());

describe('getDefaultStats', () => {
  it('returns a fresh object each call (no shared arrays)', () => {
    const a = getDefaultStats();
    a.loginDates.push('x');
    expect(getDefaultStats().loginDates).toEqual([]);
  });
});

describe('isAchievementUnlocked', () => {
  it('unknown id is never unlocked', () => {
    expect(isAchievementUnlocked('nope', stats(), skillsAt(1))).toBe(false);
  });

  it('one-time achievement uses its checkUnlock', () => {
    expect(isAchievementUnlocked('first_steps', stats(), skillsAt(1))).toBe(
      false,
    );
    expect(
      isAchievementUnlocked(
        'first_steps',
        stats({ totalMobsDefeated: 1 }),
        skillsAt(1),
      ),
    ).toBe(true);
    expect(isAchievementUnlocked('level_up', stats(), skillsAt(2))).toBe(true);
  });

  it('tiered achievement unlocks at its first tier', () => {
    expect(
      isAchievementUnlocked(
        'phantom_hunter',
        stats({ phantomsCaught: 4 }),
        skillsAt(1),
      ),
    ).toBe(false);
    expect(
      isAchievementUnlocked(
        'phantom_hunter',
        stats({ phantomsCaught: 5 }),
        skillsAt(1),
      ),
    ).toBe(true);
  });
});

describe('tiers (phantom_hunter: 5, 10, 15, 20, 25, 50, 75, 100)', () => {
  const at = (n) => stats({ phantomsCaught: n });

  it('getCurrentTier', () => {
    expect(getCurrentTier('phantom_hunter', at(0), {})).toBe(-1);
    expect(getCurrentTier('phantom_hunter', at(5), {})).toBe(0);
    expect(getCurrentTier('phantom_hunter', at(99), {})).toBe(6);
    expect(getCurrentTier('phantom_hunter', at(100), {})).toBe(7);
    expect(getCurrentTier('first_steps', at(100), {})).toBe(-1);
  });

  it('getNextTier', () => {
    expect(getNextTier('phantom_hunter', at(0), {}).level).toBe(5);
    expect(getNextTier('phantom_hunter', at(100), {})).toBeNull();
    expect(getNextTier('first_steps', at(0), {})).toBeNull();
  });

  it('getTierProgress is the % inside the current tier range', () => {
    expect(getTierProgress('phantom_hunter', at(0), {})).toBe(0);
    expect(getTierProgress('phantom_hunter', at(7), {})).toBe(40);
    expect(getTierProgress('phantom_hunter', at(100), {})).toBe(100);
    expect(getTierProgress('first_steps', at(7), {})).toBe(0);
  });

  it('getAchievementDisplayName shows the tier name once reached', () => {
    expect(getAchievementDisplayName('phantom_hunter', at(5), {})).toBe(
      'Bronze Ghost Buster',
    );
    expect(getAchievementDisplayName('first_steps', at(0), {})).toBe(
      'First Steps',
    );
    expect(getAchievementDisplayName('nope', at(0), {})).toBe('');
  });

  it('skill_mastery uses the lowest skill level', () => {
    expect(
      getCurrentTier('skill_mastery', stats(), {
        ...skillsAt(40),
        math: { level: 20 },
      }),
    ).toBe(0);
  });
});

describe('unlock detection (drives the toast)', () => {
  it('reports achievements that just flipped to unlocked', () => {
    const unlocked = getNewlyUnlockedAchievements(
      stats(),
      stats({ totalMobsDefeated: 1 }),
      skillsAt(1),
      skillsAt(1),
    );
    expect(unlocked).toContain('first_steps');
    expect(
      getNewlyUnlockedAchievements(
        stats({ totalMobsDefeated: 1 }),
        stats({ totalMobsDefeated: 2 }),
        skillsAt(1),
        skillsAt(1),
      ),
    ).not.toContain('first_steps');
  });

  it('reports tiered achievements that reached a new tier', () => {
    const tiers = getNewTierAchievements(
      stats({ phantomsCaught: 4 }),
      stats({ phantomsCaught: 5 }),
      skillsAt(1),
      skillsAt(1),
    );
    expect(tiers).toEqual([{ achievementId: 'phantom_hunter', tierIndex: 0 }]);
  });
});

describe('helpers', () => {
  it('addUniqueToArray adds once and keeps the same reference when present', () => {
    const arr = ['Zombie'];
    expect(addUniqueToArray(arr, 'Zombie')).toBe(arr);
    expect(addUniqueToArray(arr, 'Witch')).toEqual(['Zombie', 'Witch']);
  });

  it('recordLoginDate records today once (UTC date)', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-18T10:00:00Z'));
    expect(recordLoginDate([])).toEqual(['2026-11-18']);
    const once = ['2026-11-18'];
    expect(recordLoginDate(once)).toBe(once);
  });
});
