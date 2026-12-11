import React, { useCallback, useEffect, useMemo, useState } from 'react';
import SafeImage from '../../ui/SafeImage';
import { BASE_ASSETS, DIFFICULTY_CONTENT } from '../../../constants/gameData';
import {
  playAxolotlNote,
  playFail,
  playSuccessfulHit,
} from '../../../utils/soundManager';
import { useTranslation } from '../../../i18n';
import { useSafeTimeout } from './useSafeTimeout';

// Tempo constants for pattern recognition
const MAX_TEMPO_DELAY = 800; // Slowest tempo (difficulty 1, round 1)
const MIN_TEMPO_DELAY = 200; // Fastest tempo (difficulty 7, always)

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const lerp = (start, end, t) => start + (end - start) * clamp(t, 0, 1);

// Difficulty scales both the starting delay and the acceleration runway
const getTempoDelays = (completedRounds, currentDifficulty) => {
  const round = completedRounds + 1;
  // Difficulty 1: 800ms, Difficulty 7: 200ms
  const startingDelay = lerp(
    MAX_TEMPO_DELAY,
    MIN_TEMPO_DELAY,
    (currentDifficulty - 1) / 6,
  );
  // Difficulty 1: ~10 rounds to reach full speed, Difficulty 7: 1 round
  const maxRunwayRounds = lerp(10, 1, (currentDifficulty - 1) / 6);
  const runwayProgress =
    maxRunwayRounds > 1 ? (round - 1) / (maxRunwayRounds - 1) : 1;
  const rawOnDelay = lerp(startingDelay, MIN_TEMPO_DELAY, runwayProgress);
  const onDelay = clamp(rawOnDelay, MIN_TEMPO_DELAY, MAX_TEMPO_DELAY);
  // offDelay scaled to ~35% of onDelay with a 100ms floor
  const offDelay = Math.max(100, Math.round(onDelay * 0.35));
  return { onDelay, offDelay };
};

const pick = (items) => items[Math.floor(Math.random() * items.length)];

/** Simon-style mini-game: mounted for one battle; the first sequence plays as soon as it appears. */
const PatternsGame = ({ difficulty, onRoundWon }) => {
  const { t } = useTranslation();
  const { axolotlCount = 2, resetSequence = false } =
    DIFFICULTY_CONTENT.patterns[difficulty] || DIFFICULTY_CONTENT.patterns[1];
  const colors = useMemo(
    () => Object.keys(BASE_ASSETS.axolotls).slice(0, axolotlCount),
    [axolotlCount],
  );
  const later = useSafeTimeout();
  const [sequence, setSequence] = useState(() => [pick(colors)]);
  const [playerIndex, setPlayerIndex] = useState(0);
  const [isShowingSequence, setIsShowingSequence] = useState(true);
  const [completedRounds, setCompletedRounds] = useState(0);
  const [litAxolotl, setLitAxolotl] = useState(null);
  const [active, setActive] = useState(true);

  // Lights the notes one by one, then hands over to the player (timers only)
  const showSequence = useCallback(
    (seq, rounds) => {
      const { onDelay, offDelay } = getTempoDelays(rounds, difficulty);
      let i = 0;
      const playNext = () => {
        if (i < seq.length) {
          setLitAxolotl(seq[i]);
          playAxolotlNote(seq[i]);
          later(() => {
            setLitAxolotl(null);
            i++;
            later(playNext, offDelay);
          }, onDelay);
        } else {
          setIsShowingSequence(false);
        }
      };
      later(playNext, 500);
    },
    [difficulty, later],
  );

  const playSequence = (seq, rounds) => {
    setIsShowingSequence(true);
    setPlayerIndex(0);
    showSequence(seq, rounds);
  };

  // Mount only: the next rounds are started by the click handler
  useEffect(() => {
    showSequence(sequence, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startGame = () => {
    const newSequence = [pick(colors)];
    setSequence(newSequence);
    setCompletedRounds(0);
    setActive(true);
    // Same tempo as before the split: the retry starts at the tempo of the last game
    playSequence(newSequence, completedRounds);
  };

  const handleAxolotlClick = (color) => {
    if (isShowingSequence || !active) return;
    playAxolotlNote(color);

    if (color !== sequence[playerIndex]) {
      playFail();
      setActive(false);
      return;
    }
    if (playerIndex < sequence.length - 1) {
      setPlayerIndex(playerIndex + 1);
      return;
    }
    // Completed the sequence: damage grows with each round (round × 1.5)
    playSuccessfulHit();
    const newRounds = completedRounds + 1;
    setCompletedRounds(newRounds);
    later(() => onRoundWon(Math.round(newRounds * 1.5)), 300);
    // Difficulty 7 draws a whole new, longer sequence; the others add one note
    const newSequence = resetSequence
      ? Array.from({ length: sequence.length + 1 }, () => pick(colors))
      : [...sequence, pick(colors)];
    setSequence(newSequence);
    setPlayerIndex(0);
    later(() => playSequence(newSequence, completedRounds), 800);
  };

  return (
    <div className="w-full flex flex-col items-center gap-1">
      <div className="text-white text-lg font-bold py-1">
        {t('game.round', { round: completedRounds })}{' '}
        {isShowingSequence && (
          <span className="text-yellow-400 animate-pulse">
            {t('game.watch')}
          </span>
        )}
        {!isShowingSequence && active && (
          <span className="text-green-400">{t('game.yourTurn')}</span>
        )}
      </div>
      {/* Axolotls evenly placed on a circle */}
      <div className="relative w-[240px] h-[240px]">
        {colors.map((color, index) => {
          const angle = (index * (360 / colors.length) - 90) * (Math.PI / 180);
          const radius = 85;
          const x = 120 + radius * Math.cos(angle) - 40;
          const y = 120 + radius * Math.sin(angle) - 40;
          const isLit = litAxolotl === color;
          return (
            <div
              key={color}
              onClick={() => handleAxolotlClick(color)}
              className={`absolute w-[80px] h-[80px] cursor-pointer transition-all duration-200 rounded-full p-1 ${isLit ? 'scale-125 ring-4 ring-yellow-400 brightness-150 z-10' : 'hover:scale-110'} ${isShowingSequence ? 'pointer-events-none' : ''}`}
              style={{ left: x, top: y }}
            >
              <SafeImage
                src={BASE_ASSETS.axolotls[color]}
                alt={color}
                className="w-full h-full object-contain drop-shadow-lg"
              />
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] text-white bg-black/60 px-1 rounded">
                {color}
              </span>
            </div>
          );
        })}
      </div>
      {!active && completedRounds > 0 && (
        <div className="flex flex-col items-center gap-3">
          <div className="text-red-400 text-lg font-bold animate-pulse">
            {t('game.gameOver', { rounds: completedRounds })}
          </div>
          <button
            onClick={startGame}
            className="bg-blue-600 hover:bg-blue-500 text-white text-xl font-bold py-3 px-6 rounded shadow-[0_4px_0_#1e40af] active:shadow-none active:translate-y-[4px] transition-all"
          >
            {t('game.retry')}
          </button>
        </div>
      )}
    </div>
  );
};

export default PatternsGame;
