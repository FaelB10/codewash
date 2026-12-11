import { useState } from 'react';
import { calculateXPToLevel } from '../utils/gameUtils';
import {
  getStorageKey,
  safeJsonParse,
  loadProfileTheme,
  loadProfileStats,
} from './useSave';
import { defaultStorage } from '../utils/platform';

/**
 * Pure XP and level-up step of a mob kill (DEBT-05, DEBT-18), with the game's original rules:
 * one XP threshold per kill, and each boss level (20, 40, ...) left behind raises the difficulty
 * (max 7) and awards its rank badge (max tier 8, Obsidian). Cleaning has no ranks.
 * Returns the ranks won so the caller plays the popups and sounds.
 */
export const applyXpAndLevelUp = (skill, canRankUp = true) => {
  let { level, xp, difficulty } = skill;
  const earnedBadges = [...skill.earnedBadges];
  const newRanks = [];
  const xpToLevel = calculateXPToLevel(difficulty, level);
  if (xp < xpToLevel) {
    return { level, xp, difficulty, earnedBadges, newRanks, leveledUp: false };
  }

  const oldLevel = level;
  level += Math.floor(xp / xpToLevel);
  xp %= xpToLevel;
  if (canRankUp) {
    for (let lvl = oldLevel; lvl < level; lvl++) {
      if (lvl % 20 !== 0) continue;
      const tier = lvl / 20;
      if (difficulty < 7) difficulty++;
      if (!earnedBadges.includes(tier) && tier <= 8) {
        earnedBadges.push(tier);
        newRanks.push({ level: lvl, tier });
      }
    }
  }
  return { level, xp, difficulty, earnedBadges, newRanks, leveledUp: true };
};

/**
 * Hook encapsulating profile selection, theme, and stats persistence (DEBT-04).
 */
export const useGameState = (storage = defaultStorage) => {
  const [currentProfile, setCurrentProfile] = useState(() =>
    storage.getItem('currentProfile_v1')
      ? parseInt(storage.getItem('currentProfile_v1'), 10)
      : 1,
  );
  const [profileNames, setProfileNames] = useState(() =>
    safeJsonParse(
      storage.getItem('heroProfileNames_v1'),
      { 1: 'Player 1', 2: 'Player 2', 3: 'Player 3' },
      'profileNames',
    ),
  );
  const [parentStatus, setParentStatus] = useState(() =>
    safeJsonParse(
      storage.getItem('heroParentStatus_v1'),
      { 1: false, 2: false, 3: false },
      'parentStatus',
    ),
  );
  const [activeTheme, setActiveTheme] = useState(() =>
    loadProfileTheme(currentProfile, storage),
  );
  const [stats, setStats] = useState(() =>
    loadProfileStats(currentProfile, storage),
  );

  return {
    currentProfile,
    setCurrentProfile,
    profileNames,
    setProfileNames,
    parentStatus,
    setParentStatus,
    activeTheme,
    setActiveTheme,
    stats,
    setStats,
    getStorageKey,
  };
};
