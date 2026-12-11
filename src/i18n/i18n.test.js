import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LANGUAGE,
  LANGUAGES,
  MESSAGES,
  STORAGE_KEY,
  detectLanguage,
  translate,
} from './index';
import { ACHIEVEMENTS, TIER_NAMES } from '../constants/achievements';
import { BADGE_TIERS, SKILL_DATA } from '../constants/gameData';

// All dotted key paths of a locale object ('settings.title', 'tiers.0', ...)
const keysOf = (node, prefix = '') =>
  Object.entries(node).flatMap(([k, v]) =>
    v && typeof v === 'object'
      ? keysOf(v, `${prefix}${k}.`)
      : [`${prefix}${k}`],
  );
const storage = (saved) => ({
  getItem: (k) => (k === STORAGE_KEY ? saved : null),
});

describe('translate', () => {
  it('uses the language, then English, then defaultValue, then the key', () => {
    expect(translate('fr', 'settings.title')).toBe('Paramètres');
    expect(translate('xx', 'settings.title')).toBe('Settings');
    expect(
      translate('en', 'achievements.ouch.name', { defaultValue: 'Ouch!' }),
    ).toBe('Ouch!');
    expect(
      translate('fr', 'achievements.ouch.name', { defaultValue: 'Ouch!' }),
    ).toBe('Aïe !');
    expect(translate('fr', 'nope.missing')).toBe('nope.missing');
  });

  it('fills {placeholders} and leaves unknown ones', () => {
    expect(translate('fr', 'loot.levelReached', { level: 20 })).toBe(
      'NIVEAU 20 ATTEINT !',
    );
    expect(translate('en', 'menu.level', { level: 0 })).toBe('Lvl 0');
    expect(translate('en', 'menu.level')).toBe('Lvl {level}');
  });

  it('reads array entries by index', () => {
    expect(translate('fr', 'tiers.7')).toBe('Mythique');
  });
});

describe('detectLanguage', () => {
  it('prefers the saved choice', () => {
    expect(detectLanguage(storage('fr'), 'en-US')).toBe('fr');
  });

  it('otherwise uses the system language when it is available', () => {
    expect(detectLanguage(storage(null), 'fr-CA')).toBe('fr');
    expect(detectLanguage(storage('klingon'), 'FR')).toBe('fr');
  });

  it('falls back to English', () => {
    expect(detectLanguage(storage(null), 'ja-JP')).toBe(DEFAULT_LANGUAGE);
    expect(detectLanguage(storage(null), '')).toBe(DEFAULT_LANGUAGE);
  });
});

describe('locale files', () => {
  it('every file in locales/ is a language with a display name', () => {
    expect(LANGUAGES).toEqual(
      expect.arrayContaining([
        { code: 'en', name: 'English' },
        { code: 'fr', name: 'Français' },
      ]),
    );
    LANGUAGES.forEach(({ name }) => expect(name).toBeTruthy());
  });

  it('every other language has every English key', () => {
    const english = keysOf(MESSAGES.en);
    for (const code of Object.keys(MESSAGES)) {
      const keys = new Set(keysOf(MESSAGES[code]));
      expect(
        english.filter((k) => !keys.has(k)),
        code,
      ).toEqual([]);
    }
  });

  it("every t('literal') key used in the code exists in en.json", () => {
    const src = new URL('../', import.meta.url);
    const english = new Set(keysOf(MESSAGES.en));
    const used = readdirSync(src, { recursive: true })
      .filter((f) => /\.jsx?$/.test(f) && !/\.test\.jsx?$/.test(f))
      .flatMap((f) =>
        [
          ...readFileSync(
            new URL(f.replaceAll('\\', '/'), src),
            'utf8',
          ).matchAll(/\bt\('([\w.]+)'/g),
        ].map((m) => m[1]),
      );
    expect(used.length).toBeGreaterThan(50);
    expect([...new Set(used)].filter((k) => !english.has(k))).toEqual([]);
  });

  it('French covers the game data texts (achievements, tiers, badges, skills)', () => {
    const fr = new Set(keysOf(MESSAGES.fr));
    const expected = [
      ...Object.values(ACHIEVEMENTS).flatMap((a) => [
        `achievements.${a.id}.name`,
        `achievements.${a.id}.description`,
        ...(a.tiers || []).map((_, i) => `achievements.${a.id}.tiers.${i}`),
      ]),
      ...TIER_NAMES.map((_, i) => `tiers.${i}`),
      ...BADGE_TIERS.map((b) => `badges.${b.title}`),
      ...SKILL_DATA.flatMap((s) =>
        ['name', 'fantasyName', 'actionName', 'taskDescription'].map(
          (f) => `skillData.${s.id}.${f}`,
        ),
      ),
    ];
    expect(expected.filter((k) => !fr.has(k))).toEqual([]);
  });
});
