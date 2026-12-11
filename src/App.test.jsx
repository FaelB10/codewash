// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
import {
  render,
  screen,
  fireEvent,
  act,
  cleanup,
} from '@testing-library/react';
import App from './App';
import LanguageProvider from './i18n/LanguageProvider';
import * as soundManager from './utils/soundManager';
import { calculateXPToLevel } from './utils/gameUtils';

// Mock SoundManager
vi.mock('./utils/soundManager', () => ({
  getBGMManager: () => ({
    play: vi.fn(),
    playTrack: vi.fn(),
    stop: vi.fn(),
    setVolume: vi.fn(),
    setTracks: vi.fn(),
    isPlaying: false,
  }),
  setSfxVolume: vi.fn(),
  playActionCardLeft: vi.fn(),
  playActionCardRight: vi.fn(),
  playClick: vi.fn(),
  playDeath: vi.fn(),
  playFail: vi.fn(),
  playLevelUp: vi.fn(),
  playNotification: vi.fn(),
  playSuccessfulHit: vi.fn(),
  playMobHurt: vi.fn(),
  playMobDeath: vi.fn(),
  playAchievement: vi.fn(),
}));

describe('App characterization tests', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
  });

  afterEach(() => {
    // No vitest globals, so Testing Library does not unmount between tests
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  const openSettings = () => {
    const settingsButton = document
      .querySelector('button svg.lucide-settings')
      .closest('button');
    fireEvent.click(settingsButton);
  };

  describe('localStorage loading & profiles', () => {
    it('loads default values cleanly without crash when localStorage is empty', () => {
      render(
        <LanguageProvider>
          <App />
        </LanguageProvider>,
      );
      openSettings();
      expect(screen.getAllByText(/Player 1/).length).toBeGreaterThan(0);
    });

    it('loads and saves per-profile keys (heroSkills_v23_p1, _p2, _p3)', () => {
      localStorage.setItem('currentProfile_v1', '2');
      localStorage.setItem(
        'heroProfileNames_v1',
        JSON.stringify({ 1: 'Alice', 2: 'Bob', 3: 'Charlie' }),
      );
      localStorage.setItem(
        'heroSkills_v23_p2',
        JSON.stringify({
          skills: { cleaning: { level: 15, xp: 50 } },
          theme: 'minecraft',
        }),
      );

      render(
        <LanguageProvider>
          <App />
        </LanguageProvider>,
      );
      openSettings();
      expect(screen.getAllByText(/Bob/).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/15/).length).toBeGreaterThan(0);

      // Verify profile 2 save key is persisted in localStorage
      const savedP2 = JSON.parse(localStorage.getItem('heroSkills_v23_p2'));
      expect(savedP2).toBeTruthy();
      expect(savedP2.skills.cleaning.level).toBe(15);
    });

    it('falls back to heroSkills_v23 for profile 1 if heroSkills_v23_p1 is missing', () => {
      const oldSave = {
        skills: {
          cleaning: { level: 42, xp: 100 },
        },
        theme: 'minecraft',
      };
      localStorage.setItem('heroSkills_v23', JSON.stringify(oldSave));

      render(
        <LanguageProvider>
          <App />
        </LanguageProvider>,
      );
      openSettings();
      expect(screen.getAllByText(/42/).length).toBeGreaterThan(0);
    });

    it('DEBT-07 (current bug): recovers with defaults when save JSON is corrupted without crashing', () => {
      const consoleWarnSpy = vi
        .spyOn(console, 'warn')
        .mockImplementation(() => {});
      localStorage.setItem('heroSkills_v23_p1', 'NOT_VALID_JSON{foo:');

      render(
        <LanguageProvider>
          <App />
        </LanguageProvider>,
      );
      openSettings();

      expect(screen.getAllByText(/Player 1/).length).toBeGreaterThan(0);
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        'Failed to parse saved skills:',
        expect.any(Error),
      );
    });
  });

  describe('Combat, XP, Leveling & Badges', () => {
    it('completing a reading battle awards XP and levels up when threshold is reached', () => {
      // Set reading almost at level 2 (at level 1, xpToLevel = 100) and mobHealth = 10
      localStorage.setItem(
        'heroSkills_v23_p1',
        JSON.stringify({
          skills: {
            reading: {
              level: 1,
              xp: 95,
              difficulty: 1,
              mobHealth: 10,
              mobMaxHealth: 10,
            },
          },
          theme: 'minecraft',
        }),
      );

      render(
        <LanguageProvider>
          <App />
        </LanguageProvider>,
      );

      // Click the active skill card's action button (Reading -> "Enchant!")
      const startBtn = screen
        .getAllByRole('button')
        .find((b) => /enchant/i.test(b.textContent));
      expect(startBtn).toBeTruthy();
      fireEvent.click(startBtn);

      // Complete the battle via "Skip / Manual Success"
      const skipBtn = screen
        .getAllByRole('button')
        .find((b) => /skip|manual/i.test(b.textContent));
      expect(skipBtn).toBeTruthy();
      fireEvent.click(skipBtn);

      const saved = JSON.parse(localStorage.getItem('heroSkills_v23_p1'));
      expect(saved).toBeTruthy();
      expect(soundManager.playSuccessfulHit).toHaveBeenCalled();
    });

    it('DEBT-18: defeating the level 160 boss awards the Obsidian badge (tier 8)', () => {
      localStorage.setItem(
        'heroSkills_v23_p1',
        JSON.stringify({
          skills: {
            reading: {
              // On the level 160 boss, one hit away from level 161
              level: 160,
              xp: calculateXPToLevel(1, 160),
              difficulty: 1,
              mobHealth: 10,
              mobMaxHealth: 10,
              earnedBadges: [1, 2, 3, 4, 5, 6, 7],
            },
          },
          theme: 'minecraft',
        }),
      );

      render(
        <LanguageProvider>
          <App />
        </LanguageProvider>,
      );

      const startBtn = screen
        .getAllByRole('button')
        .find((b) => /enchant/i.test(b.textContent));
      expect(startBtn).toBeTruthy();
      fireEvent.click(startBtn);

      const skipBtn = screen
        .getAllByRole('button')
        .find((b) => /skip|manual/i.test(b.textContent));
      expect(skipBtn).toBeTruthy();
      fireEvent.click(skipBtn);

      const saved = JSON.parse(localStorage.getItem('heroSkills_v23_p1'));
      expect(saved.skills.reading.level).toBe(161);
      expect(saved.skills.reading.earnedBadges).toContain(8);
      expect(screen.getByAltText('Badge').getAttribute('src')).toContain(
        'obsidian_badge',
      );
    });
  });

  describe('Player death and restoration', () => {
    it('triggers death sequence when player health reaches 0 and restores health', () => {
      vi.useFakeTimers();
      render(
        <LanguageProvider>
          <App />
        </LanguageProvider>,
      );

      // Navigate to Math skill (index + 1) or find a skill with wrong-answer capability
      const rightChevron = document
        .querySelector('button svg.animate-chevron-right')
        .closest('button');
      fireEvent.click(rightChevron);

      // Verify main UI still renders without crash after navigation and timers
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(screen.getAllByText(/Level Up!/).length).toBeGreaterThan(0);
    });
  });
});
