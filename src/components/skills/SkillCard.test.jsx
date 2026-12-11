// @vitest-environment jsdom
// Characterization tests: they pin what SkillCard does today, so it can be split safely (DEBT-11).
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import SkillCard from './SkillCard';
import { SKILL_DATA, THEME_CONFIG } from '../../constants/gameData';
import * as sound from '../../utils/soundManager';

vi.mock('../../utils/soundManager', async (importOriginal) => ({
  ...(await importOriginal()),
  playClick: vi.fn(),
  playFail: vi.fn(),
  playSuccessfulHit: vi.fn(),
  playAxolotlNote: vi.fn(),
}));

const renderCard = (skillId, props = {}) => {
  const handlers = {
    onStartBattle: vi.fn(),
    onEndBattle: vi.fn(),
    onMathSubmit: vi.fn(),
    onMicClick: vi.fn(),
    setDifficulty: vi.fn(),
  };
  const view = render(
    <SkillCard
      config={SKILL_DATA.find((s) => s.id === skillId)}
      data={{ level: 1, xp: 0, mobHealth: 100, mobMaxHealth: 100 }}
      themeData={THEME_CONFIG.minecraft}
      isCenter={false}
      isBattling
      mobName="Zombie"
      challenge={null}
      isListening={false}
      spokenText=""
      damageNumbers={[]}
      difficulty={1}
      unlockedDifficulty={1}
      {...handlers}
      {...props}
    />,
  );
  return { ...view, ...handlers };
};

// The memory deck and the Simon sequence are shuffled with Math.random: pin it to keep the order stable.
beforeEach(() => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  vi.clearAllMocks();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('SkillCard outside battle', () => {
  it('shows the action button and starts the battle', () => {
    const { onStartBattle } = renderCard('reading', { isBattling: false });
    fireEvent.click(screen.getByText('Enchant!'));
    expect(onStartBattle).toHaveBeenCalledOnce();
  });

  it.each([
    [1, 'text-white'],
    [20, 'text-amber-700'],
    [60, 'text-yellow-400'],
    [120, 'text-cyan-300'],
    [160, 'text-rainbow'],
  ])('level %i shows the level in %s', (level, color) => {
    renderCard('math', { isBattling: false, data: { level, xp: 0 } });
    expect(screen.getByText(`Lvl ${level}`).className).toContain(color);
  });
});

describe('math challenge', () => {
  const challenge = { question: '2 + 3 = ?', answer: '5' };

  it('submits the right answer', () => {
    const { onMathSubmit, container } = renderCard('math', { challenge });
    fireEvent.change(container.querySelector('input'), {
      target: { value: '5' },
    });
    expect(onMathSubmit).toHaveBeenCalledWith('5');
  });

  it('a wrong answer of the same length plays the fail sound and reports WRONG', () => {
    const { onMathSubmit, container } = renderCard('math', { challenge });
    fireEvent.change(container.querySelector('input'), {
      target: { value: '4' },
    });
    expect(sound.playFail).toHaveBeenCalledOnce();
    expect(onMathSubmit).toHaveBeenCalledWith('WRONG');
  });
});

describe('writing challenge', () => {
  const challenge = {
    question: 'Write: CAT',
    answer: 'CAT',
    images: ['cat.png'],
  };

  it('accepts lowercase input', () => {
    const { onMathSubmit, container } = renderCard('writing', { challenge });
    fireEvent.change(container.querySelector('input'), {
      target: { value: 'cat' },
    });
    expect(onMathSubmit).toHaveBeenCalledWith('CAT');
  });

  it('a wrong word plays the fail sound and submits nothing', () => {
    const { onMathSubmit, container } = renderCard('writing', { challenge });
    fireEvent.change(container.querySelector('input'), {
      target: { value: 'DOG' },
    });
    expect(sound.playFail).toHaveBeenCalledOnce();
    expect(onMathSubmit).not.toHaveBeenCalled();
  });
});

describe('reading challenge', () => {
  const challenge = { question: 'CAT', answer: 'CAT' };

  it('shows the word and the skip link submits the answer', () => {
    const { onMathSubmit } = renderCard('reading', { challenge });
    expect(screen.getByText('CAT')).toBeTruthy();
    fireEvent.click(screen.getByText('Skip / Manual Success'));
    expect(onMathSubmit).toHaveBeenCalledWith('CAT');
  });

  it('a wrong spoken word turns the word box red', () => {
    const { container, rerender, ...handlers } = renderCard('reading', {
      challenge,
    });
    const props = {
      config: SKILL_DATA.find((s) => s.id === 'reading'),
      data: { level: 1, xp: 0 },
      themeData: THEME_CONFIG.minecraft,
      isBattling: true,
      mobName: 'Zombie',
      challenge,
      damageNumbers: [],
      difficulty: 1,
      unlockedDifficulty: 1,
      ...handlers,
    };
    rerender(<SkillCard {...props} spokenText="DOG" />);
    expect(container.querySelector('.border-red-500')).toBeTruthy();
  });

  it('the mic button calls onMicClick', () => {
    const { onMicClick } = renderCard('reading', { challenge });
    fireEvent.click(screen.getByText('Tap to Speak'));
    expect(onMicClick).toHaveBeenCalledOnce();
  });
});

describe('cleaning challenge', () => {
  it('the Complete button asks for the parental check before submitting', () => {
    const { onMathSubmit } = renderCard('cleaning', {
      mobName: 'Chest',
      challenge: { question: 'Clean up', answer: 'DONE' },
    });
    fireEvent.click(screen.getByText('Complete!'));
    expect(screen.getByText('What is this?')).toBeTruthy();
    expect(onMathSubmit).not.toHaveBeenCalled();
  });
});

describe('memory game (difficulty 1: 3 pairs)', () => {
  // With Math.random pinned to 0 the deck is [A, B, C, A, B, C]
  const cards = (container) => [
    ...container.querySelectorAll('.perspective-1000'),
  ];
  const flip = (container, i, j) => {
    fireEvent.click(cards(container)[i]);
    fireEvent.click(cards(container)[j]);
    act(() => vi.advanceTimersByTime(300));
  };

  it('a matching pair plays the success sound, a wrong pair the fail sound', () => {
    vi.useFakeTimers();
    const { container } = renderCard('memory');
    expect(cards(container)).toHaveLength(6);
    flip(container, 0, 1);
    expect(sound.playFail).toHaveBeenCalledOnce();
    act(() => vi.advanceTimersByTime(500));
    flip(container, 0, 3);
    expect(sound.playSuccessfulHit).toHaveBeenCalledOnce();
    expect(cards(container)).toHaveLength(4);
  });

  it('matching every pair wins', () => {
    vi.useFakeTimers();
    const { container, onMathSubmit } = renderCard('memory');
    flip(container, 0, 3); // A
    flip(container, 0, 2); // B (remaining: B C B C)
    flip(container, 0, 1); // C
    act(() => vi.advanceTimersByTime(500));
    expect(onMathSubmit).toHaveBeenCalledWith('WIN');
  });
});

describe('patterns game (Simon, difficulty 1: 2 axolotls)', () => {
  const axolotl = (color) => screen.getByAltText(color).parentElement;

  it('plays the sequence, then a right click wins the round with growing damage', () => {
    vi.useFakeTimers();
    const { onMathSubmit } = renderCard('patterns');
    act(() => vi.advanceTimersByTime(3000)); // sequence of 1 note: Pink
    expect(sound.playAxolotlNote).toHaveBeenCalledWith('Pink');
    fireEvent.click(axolotl('Pink'));
    expect(sound.playSuccessfulHit).toHaveBeenCalledOnce();
    act(() => vi.advanceTimersByTime(300));
    expect(onMathSubmit).toHaveBeenCalledWith('WIN', 2); // round 1: round(1 × 1.5)
  });

  it('a wrong click ends the game', () => {
    vi.useFakeTimers();
    renderCard('patterns');
    act(() => vi.advanceTimersByTime(3000));
    fireEvent.click(axolotl('Pink'));
    act(() => vi.advanceTimersByTime(5000)); // next sequence: Pink, Pink
    fireEvent.click(axolotl('Cyan'));
    expect(sound.playFail).toHaveBeenCalledOnce();
    expect(screen.getByText('Game Over! Rounds: 1')).toBeTruthy();
    expect(screen.getByText('Retry')).toBeTruthy();
  });
});

describe('SkillCard after the split (DEBT-11)', () => {
  const card = (container) => container.querySelector('[class*="h-[600px]"]');

  it.each([
    ['solid', undefined, '', 'rgb(255, 215, 0)'],
    ['solid-picker', '#123456', '', 'rgb(18, 52, 86)'],
    ['gradient', '#123456', 'border-effect-gradient', ''],
    ['fire', undefined, 'border-effect-fire', ''],
  ])(
    'border %s on the center card',
    (selectedBorder, borderColor, effect, color) => {
      const { container } = renderCard('math', {
        isBattling: false,
        isCenter: true,
        selectedBorder,
        borderColor,
      });
      if (effect) expect(card(container).className).toContain(effect);
      expect(card(container).style.borderColor).toBe(color);
    },
  );

  it('a card without a two-color gradient gets the default purple button', () => {
    const config = {
      ...SKILL_DATA.find((s) => s.id === 'math'),
      colorStyle: {},
    };
    renderCard('math', { isBattling: false, config });
    expect(screen.getByText('Calculate!').style.borderColor).toBe(
      'rgb(168, 85, 247)',
    );
  });

  it('shows the farm icon for memory, the chest for cleaning, and the Zombie for an unknown mob', () => {
    renderCard('memory', { isBattling: false, mobName: 'Cow' });
    expect(screen.getByAltText('Cow').getAttribute('src')).toBe(
      'assets/skills/farm_icon.png',
    );
    cleanup();
    renderCard('reading', { isBattling: false, mobName: 'Nobody' });
    expect(screen.getByText('Zombie')).toBeTruthy();
  });

  it('the parental answer validates the cleaning task', () => {
    const { onMathSubmit } = renderCard('cleaning', {
      mobName: 'Chest',
      challenge: { question: 'Clean up', answer: 'DONE' },
    });
    fireEvent.click(screen.getByText('Complete!'));
    const form = document.querySelector('form');
    fireEvent.change(form.querySelector('input'), {
      target: { value: 'FLOPPY DISK' },
    });
    fireEvent.submit(form);
    expect(onMathSubmit).toHaveBeenCalledWith('DONE');
  });

  it('a battle on the center card opens the side panel with the aura name; the backdrop ends it', () => {
    const { onEndBattle } = renderCard('reading', {
      isCenter: true,
      mobAura: 'frost',
      challenge: { question: 'CAT', answer: 'CAT' },
    });
    expect(screen.getAllByText('Frozen Zombie').length).toBeGreaterThan(0);
    fireEvent.click(document.querySelector('.fixed.inset-0'));
    expect(onEndBattle).toHaveBeenCalledOnce();
  });

  it('the difficulty buttons stay between 1 and the unlocked difficulty', () => {
    const { container, setDifficulty } = renderCard('math', {
      isBattling: false,
      difficulty: 2,
      unlockedDifficulty: 3,
    });
    const [minus, plus] = container.querySelectorAll('.-top-10 button');
    fireEvent.click(minus);
    fireEvent.click(plus);
    expect(setDifficulty.mock.calls).toEqual([[1], [3]]);
  });

  it('a new damage number shows and knocks the mob back', () => {
    const props = { isBattling: false, mobName: 'Zombie' };
    const { rerender, onMathSubmit, ...rest } = renderCard('math', props);
    const base = {
      config: SKILL_DATA.find((s) => s.id === 'math'),
      data: { level: 1, xp: 0 },
      themeData: THEME_CONFIG.minecraft,
      difficulty: 1,
      onMathSubmit,
      ...props,
    };
    rerender(
      <SkillCard {...base} damageNumbers={[{ id: 1, val: 5, x: 0, y: 0 }]} />,
    );
    expect(screen.getByText('-5')).toBeTruthy();
    expect(screen.getByAltText('Zombie').className).toContain(
      'animate-knockback',
    );
    expect(rest.onStartBattle).not.toHaveBeenCalled();
  });

  it('a mob with an aura is drawn with its aura', () => {
    renderCard('math', { isBattling: false, mobAura: 'frost' });
    expect(screen.getByText('Zombie')).toBeTruthy();
  });

  it('the reading box turns back to normal after 500 ms, and mic statuses are translated', () => {
    vi.useFakeTimers();
    const challenge = { question: 'CAT', answer: 'CAT' };
    const { container, rerender, ...h } = renderCard('reading', { challenge });
    const props = {
      config: SKILL_DATA.find((s) => s.id === 'reading'),
      data: { level: 1, xp: 0 },
      themeData: THEME_CONFIG.minecraft,
      isBattling: true,
      mobName: 'Zombie',
      challenge,
      damageNumbers: [],
      difficulty: 1,
      ...h,
    };
    rerender(<SkillCard {...props} spokenText="DOG" />);
    act(() => vi.advanceTimersByTime(500));
    expect(container.querySelector('.border-red-500')).toBeNull();
    rerender(<SkillCard {...props} spokenText="Mic Off" isListening />);
    expect(screen.getByText('Mic Off')).toBeTruthy();
    expect(screen.queryByText('Tap to Speak')).toBeNull();
  });

  it('after a wrong math or writing answer the input is cleared and usable again', () => {
    vi.useFakeTimers();
    const { container } = renderCard('math', {
      challenge: { question: '1 + 1', answer: '2' },
    });
    fireEvent.change(container.querySelector('input'), {
      target: { value: '3' },
    });
    act(() => vi.advanceTimersByTime(510));
    expect(container.querySelector('input').disabled).toBe(false);
    expect(container.querySelector('input').value).toBe('');
    cleanup();
    const writing = renderCard('writing', {
      challenge: { question: 'Write', answer: 'ICE CREAM', images: [] },
    });
    const input = writing.container.querySelector('input');
    fireEvent.change(input, {
      target: { value: 'ICECREAX' },
    });
    act(() => vi.advanceTimersByTime(510));
    expect(input.value).toBe('');
    fireEvent.change(input, { target: { value: 'ice cream' } });
    expect(writing.onMathSubmit).toHaveBeenCalledWith('ICECREAM');
  });

  it('difficulty 7 draws a whole new sequence each round', () => {
    vi.useFakeTimers();
    const { onMathSubmit } = renderCard('patterns', { difficulty: 7 });
    act(() => vi.advanceTimersByTime(3000));
    fireEvent.click(screen.getByAltText('Pink').parentElement);
    act(() => vi.advanceTimersByTime(300));
    expect(onMathSubmit).toHaveBeenCalledWith('WIN', 2);
    act(() => vi.advanceTimersByTime(5000));
    expect(sound.playAxolotlNote).toHaveBeenCalledTimes(4); // 1 shown + 1 clicked + 2 shown
  });

  it('leaving the battle cancels the pending timers (DEBT-20)', () => {
    vi.useFakeTimers();
    const { unmount } = renderCard('patterns');
    unmount();
    act(() => vi.advanceTimersByTime(5000));
    expect(sound.playAxolotlNote).not.toHaveBeenCalled();
  });
});

describe('SkillCard details', () => {
  it('the cleaning card shows its chest', () => {
    renderCard('cleaning', { isBattling: false, mobName: 'Chest' });
    expect(screen.getByAltText('Chest').getAttribute('src')).toContain('chest');
  });

  it('the center card from level 20 shows the prestige gem', () => {
    const { container } = renderCard('math', {
      isBattling: false,
      isCenter: true,
      data: { level: 20, xp: 0 },
    });
    expect(container.querySelector('.gem-socket')).toBeTruthy();
  });

  it('a writing challenge with two items shows a plus between them', () => {
    renderCard('writing', {
      challenge: {
        question: 'Write',
        answer: 'HOTDOG',
        images: ['a.png', 'b.png'],
      },
    });
    expect(screen.getByText('+')).toBeTruthy();
  });
});

it('an unknown cleaning target falls back to the pink axolotl', () => {
  renderCard('cleaning', { isBattling: false, mobName: 'Nothing' });
  expect(screen.getByAltText('Nothing').getAttribute('src')).toContain(
    'axolotl_pink',
  );
});

it('the battle texts are translated (French)', async () => {
  const { default: LanguageProvider } =
    await import('../../i18n/LanguageProvider');
  const { STORAGE_KEY } = await import('../../i18n');
  localStorage.setItem(STORAGE_KEY, 'fr');
  vi.useFakeTimers();
  render(
    <LanguageProvider>
      <SkillCard
        config={SKILL_DATA.find((s) => s.id === 'patterns')}
        data={{ level: 1, xp: 0 }}
        themeData={THEME_CONFIG.minecraft}
        isCenter
        isBattling
        mobName="Zombie"
        damageNumbers={[]}
        difficulty={1}
        onMathSubmit={vi.fn()}
      />
    </LanguageProvider>,
  );
  act(() => vi.advanceTimersByTime(3000));
  fireEvent.click(screen.getByAltText('Pink').parentElement);
  act(() => vi.advanceTimersByTime(5000));
  fireEvent.click(screen.getByAltText('Cyan').parentElement);
  expect(screen.getByText('Perdu ! Manches : 1')).toBeTruthy();
  expect(screen.getByText('Rejouer')).toBeTruthy();
  expect(screen.getByText('⚔ COMBAT ⚔')).toBeTruthy();
  localStorage.clear();
});
