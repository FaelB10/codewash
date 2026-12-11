// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { applyXpAndLevelUp, useGameState } from './useGameState';
import { calculateXPToLevel } from '../utils/gameUtils';

describe('useGameState & applyXpAndLevelUp (DEBT-04, DEBT-05, DEBT-18)', () => {
  const skill = (level, xp, earnedBadges = []) => ({
    level,
    xp,
    difficulty: 1,
    earnedBadges,
  });

  it('applyXpAndLevelUp keeps the level below the XP threshold', () => {
    const r = applyXpAndLevelUp(skill(5, calculateXPToLevel(1, 5) - 1));
    expect(r.leveledUp).toBe(false);
    expect(r.level).toBe(5);
    expect(r.newRanks).toEqual([]);
  });

  it('applyXpAndLevelUp gives no rank on arriving at a boss level', () => {
    const r = applyXpAndLevelUp(skill(159, calculateXPToLevel(1, 159) + 3));
    expect(r).toMatchObject({
      level: 160,
      xp: 3,
      difficulty: 1,
      leveledUp: true,
    });
    expect(r.newRanks).toEqual([]);
  });

  it('applyXpAndLevelUp awards Obsidian (tier 8) and raises difficulty when leaving the level 160 boss', () => {
    const start = skill(160, calculateXPToLevel(1, 160), [1, 2, 3, 4, 5, 6, 7]);
    const r = applyXpAndLevelUp(start);
    expect(r).toMatchObject({ level: 161, difficulty: 2, leveledUp: true });
    expect(r.earnedBadges).toContain(8);
    expect(r.newRanks).toEqual([{ level: 160, tier: 8 }]);
    expect(start.earnedBadges).not.toContain(8);
  });

  it('applyXpAndLevelUp gives no rank to cleaning', () => {
    const r = applyXpAndLevelUp(skill(20, calculateXPToLevel(1, 20)), false);
    expect(r).toMatchObject({ level: 21, difficulty: 1, earnedBadges: [] });
    expect(r.newRanks).toEqual([]);
  });

  it('useGameState initializes defaults from storage', () => {
    localStorage.clear();
    const { result } = renderHook(() => useGameState());
    expect(result.current.currentProfile).toBe(1);
    expect(result.current.activeTheme).toBe('minecraft');
    expect(result.current.profileNames[1]).toBe('Player 1');

    act(() => {
      result.current.setActiveTheme('ocean');
    });
    expect(result.current.activeTheme).toBe('ocean');
  });
});
