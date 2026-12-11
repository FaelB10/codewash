// Characterization tests: they freeze the CURRENT behavior of gameUtils.js (DEBT-02, DEBT-08).
// A failing test here means behavior changed: fix the code, or update the test on purpose in the same PR.
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getEncounterType,
  getMobForSkill,
  getRandomMob,
  getDifficultyMultiplier,
  calculateDamage,
  calculateMobHealth,
  getExpectedDifficulty,
  calculateXPReward,
  calculateXPToLevel,
  getReadingWord,
  generateMathProblem,
  getWordForDifficulty,
} from './gameUtils';
import {
  HOSTILE_MOBS,
  FUNNY_LONG_WORDS,
  READING_WORDS,
  CHEST_BLOCKS,
  SPECIAL_CHESTS,
} from '../constants/gameData';

// Math.random is not injectable yet (DEBT-08): stub it to replay a fixed sequence.
const stubRandom = (...values) => {
  const spy = vi.spyOn(Math, 'random');
  values.forEach((v) => spy.mockReturnValueOnce(v));
  return spy;
};
// Evaluates "a × b ÷ c = ?" as plain arithmetic.
const evaluate = (question) =>
  Function(
    `return ${question.replace(' = ?', '').replaceAll('×', '*').replaceAll('÷', '/')}`,
  )();

afterEach(() => vi.restoreAllMocks());

describe('getEncounterType: 20-level cycle', () => {
  it.each([
    [1, 'hostile'],
    [9, 'hostile'],
    [10, 'miniboss'],
    [11, 'hostile'],
    [19, 'hostile'],
    [20, 'boss'],
    [21, 'hostile'],
    [30, 'miniboss'],
    [40, 'boss'],
    [200, 'boss'],
  ])('level %i -> %s', (level, type) => {
    expect(getEncounterType(level)).toBe(type);
  });
});

describe('combat formulas', () => {
  it.each([
    [1, 1],
    [2, 3],
    [3, 9],
    [7, 729],
  ])('difficulty %i multiplier is %i', (d, m) => {
    expect(getDifficultyMultiplier(d)).toBe(m);
  });

  it('damage ignores player level and mob always dies in 5 hits', () => {
    for (let d = 1; d <= 7; d++) {
      expect(calculateDamage(1, d)).toBe(calculateDamage(150, d));
      expect(calculateMobHealth(d) / calculateDamage(1, d)).toBe(5);
    }
    expect(calculateDamage(1, 1)).toBe(12);
    expect(calculateMobHealth(1)).toBe(60);
  });

  it.each([
    [1, 1],
    [20, 1],
    [21, 2],
    [40, 2],
    [121, 7],
    [500, 7],
  ])('level %i expects difficulty %i', (level, d) => {
    expect(getExpectedDifficulty(level)).toBe(d);
  });
});

describe('XP formulas', () => {
  it('without player level, falls back to the legacy formula', () => {
    expect(calculateXPReward(1)).toBe(100);
    expect(calculateXPReward(3)).toBe(900);
    expect(calculateXPToLevel(2)).toBe(300);
  });

  it('pins current values', () => {
    expect(calculateXPReward(1, 1)).toBe(100);
    expect(calculateXPToLevel(1, 1)).toBe(100);
    expect(calculateXPReward(2, 21)).toBe(596);
    expect(calculateXPToLevel(2, 21)).toBe(596);
  });

  it('1 kill = 1 level when playing at the expected difficulty', () => {
    for (let level = 1; level <= 160; level++) {
      const d = getExpectedDifficulty(level);
      expect(calculateXPReward(d, level)).toBe(calculateXPToLevel(d, level));
    }
  });

  it('playing below the expected difficulty is penalized by 0.3 per missing tier', () => {
    const full = Math.floor(100 * Math.pow(1.035, 40));
    expect(calculateXPReward(1, 41)).toBe(Math.floor(full * 0.3 * 0.3));
  });
});

describe('getMobForSkill', () => {
  const skill = {
    readingMob: 'Witch',
    currentBoss: 'Wither',
    currentMiniboss: 'Ravager',
    memoryMob: 'Cat',
  };

  it('cleaning: Ender Chest every 20 levels, Shulker Box every 5, else standard chests in order', () => {
    const standard = Object.keys(CHEST_BLOCKS).filter(
      (k) => !SPECIAL_CHESTS.includes(k),
    );
    expect(getMobForSkill({ id: 'cleaning' }, { level: 20 })).toBe(
      'Ender Chest',
    );
    expect(getMobForSkill({ id: 'cleaning' }, { level: 5 })).toBe(
      'Shulker Box',
    );
    expect(getMobForSkill({ id: 'cleaning' }, { level: 1 })).toBe(standard[0]);
  });

  it('returns the stored mob for each encounter type (no random change on re-render)', () => {
    expect(getMobForSkill({ id: 'memory' }, { ...skill, level: 20 })).toBe(
      'Cat',
    );
    expect(getMobForSkill({ id: 'reading' }, { ...skill, level: 20 })).toBe(
      'Wither',
    );
    expect(getMobForSkill({ id: 'reading' }, { ...skill, level: 10 })).toBe(
      'Ravager',
    );
    expect(getMobForSkill({ id: 'reading' }, { ...skill, level: 3 })).toBe(
      'Witch',
    );
  });

  it('picks a new mob when none is stored yet', () => {
    expect(getMobForSkill({ id: 'memory' }, { level: 1 })).toBeTruthy();
    expect(getMobForSkill({ id: 'reading' }, { level: 20 })).toBeTruthy();
    expect(getMobForSkill({ id: 'reading' }, { level: 10 })).toBeTruthy();
    expect(Object.keys(HOSTILE_MOBS)).toContain(
      getMobForSkill({ id: 'math' }, { level: 3 }),
    );
  });

  it('other skills keep a valid current mob and replace an unknown one', () => {
    expect(
      getMobForSkill({ id: 'other' }, { level: 3, currentMob: 'Witch' }),
    ).toBe('Witch');
    expect(Object.keys(HOSTILE_MOBS)).toContain(
      getMobForSkill({ id: 'other' }, { level: 3, currentMob: 'Nope' }),
    );
  });
});

describe('getRandomMob', () => {
  it('never returns the excluded mob', () => {
    const first = Object.keys(HOSTILE_MOBS)[0];
    stubRandom(0);
    expect(getRandomMob(first)).toBe(Object.keys(HOSTILE_MOBS)[1]);
  });
});

describe('generateMathProblem', () => {
  it('answers are arithmetically correct at every difficulty', () => {
    for (let d = 1; d <= 7; d++) {
      for (let i = 0; i < 200; i++) {
        const { question, answer } = generateMathProblem(d);
        expect(evaluate(question), `${question} (difficulty ${d})`).toBe(
          Number(answer),
        );
      }
    }
  });

  it('difficulties 6 and 7 are flagged pemdas / nightmare', () => {
    expect(generateMathProblem(6).isPemdas).toBe(true);
    expect(generateMathProblem(7).isNightmare).toBe(true);
  });

  it('difficulty 1 with random=0 gives "0 + 0"', () => {
    stubRandom(0, 0, 0);
    expect(generateMathProblem(1)).toEqual({
      type: 'math',
      question: '0 + 0 = ?',
      answer: '0',
    });
  });

  it('DEBT-23 fixed: subtraction with a = 0 gives "0 - 0"', () => {
    // difficulty 3 ops = ['+', '-']: 0.9 picks '-', then a = 0, then b = 0
    stubRandom(0.9, 0, 0);
    expect(generateMathProblem(3)).toEqual({
      type: 'math',
      question: '0 - 0 = ?',
      answer: '0',
    });
  });

  it('subtraction answers are never negative', () => {
    for (let d = 3; d <= 5; d++) {
      for (let i = 0; i < 500; i++)
        expect(Number(generateMathProblem(d).answer)).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('word selection', () => {
  it('reading: difficulty 7 uses funny long words, others pick from the list of length difficulty + 2', () => {
    expect(FUNNY_LONG_WORDS).toContain(getReadingWord(7));
    for (let d = 1; d <= 6; d++)
      expect(READING_WORDS[d + 2]).toContain(getReadingWord(d));
  });

  it('DEBT-26 fixed: every reading word has as many letters as its list says (spaces not counted)', () => {
    const misfiled = Object.entries(READING_WORDS).flatMap(([len, words]) =>
      words
        .filter((w) => w.replaceAll(' ', '').length !== Number(len))
        .map((w) => `${len}:${w}`),
    );
    expect(misfiled).toEqual([]);
  });

  it('writing: returns an uppercase word and difficulties 6-7 reuse pool 5', () => {
    const w = getWordForDifficulty(1);
    expect(w.word).toBe(w.word.toUpperCase());
    expect(w).toHaveProperty('displayName');
    expect(w).toHaveProperty('image');
    stubRandom(0, 0, 0);
    const five = getWordForDifficulty(5);
    expect(getWordForDifficulty(7)).toEqual(five);
  });
});
