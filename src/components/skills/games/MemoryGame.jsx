import React, { useState } from 'react';
import SafeImage from '../../ui/SafeImage';
import { DIFFICULTY_CONTENT, FRIENDLY_MOBS } from '../../../constants/gameData';
import {
  playClick,
  playFail,
  playSuccessfulHit,
} from '../../../utils/soundManager';
import { useSafeTimeout } from './useSafeTimeout';

const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);

const makeDeck = (pairs) => {
  const mobs = shuffle(Object.keys(FRIENDLY_MOBS)).slice(0, pairs);
  return shuffle([...mobs, ...mobs]).map((mob, i) => ({
    id: i,
    color: mob,
    img: FRIENDLY_MOBS[mob],
  }));
};

/** Memory mini-game: mounted for one battle, so a new battle always starts with a new deck. */
const MemoryGame = ({ difficulty, cardBack, onWin }) => {
  const { pairs = 3, gridCols = 4 } =
    DIFFICULTY_CONTENT.memory[difficulty] || DIFFICULTY_CONTENT.memory[1];
  const later = useSafeTimeout();
  const [cards] = useState(() => makeDeck(pairs));
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [matchedPairs, setMatchedPairs] = useState([]);
  const [isProcessingMatch, setIsProcessingMatch] = useState(false);
  const [mismatchShake, setMismatchShake] = useState(false);

  const handleCardClick = (index) => {
    if (
      isProcessingMatch ||
      flippedIndices.includes(index) ||
      matchedPairs.includes(cards[index].color)
    )
      return;
    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);
    playClick();

    if (newFlipped.length === 2) {
      setIsProcessingMatch(true);
      later(() => {
        if (cards[newFlipped[0]].color === cards[newFlipped[1]].color) {
          playSuccessfulHit();
          const newMatched = [...matchedPairs, cards[newFlipped[0]].color];
          setMatchedPairs(newMatched);
          setFlippedIndices([]);
          setIsProcessingMatch(false);
          if (newMatched.length === pairs) later(onWin, 500);
        } else {
          playFail();
          setMismatchShake(true);
          later(() => {
            setMismatchShake(false);
            setFlippedIndices([]);
            setIsProcessingMatch(false);
          }, 500);
        }
      }, 300);
    }
  };

  return (
    <div
      className={`flex-1 grid gap-2 bg-black/20 p-2 rounded items-center`}
      style={{ gridTemplateColumns: `repeat(${gridCols}, 1fr)` }}
    >
      {cards.map((card, index) => {
        const isFlipped = flippedIndices.includes(index);
        if (matchedPairs.includes(card.color))
          return <div key={card.id} className="w-full aspect-[2/3]"></div>;
        return (
          <div
            key={card.id}
            onClick={() => handleCardClick(index)}
            className={`w-full aspect-[2/3] cursor-pointer transition-all duration-300 perspective-1000 relative transform-style-3d ${isFlipped ? 'rotate-y-180' : ''} ${mismatchShake && isFlipped ? 'animate-shake-flipped border-red-500' : ''}`}
          >
            <div
              className="absolute inset-0 backface-hidden w-full h-full"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <SafeImage
                src={cardBack}
                className="w-full h-full object-cover rounded border border-stone-600"
              />
            </div>
            <div
              className="absolute inset-0 backface-hidden w-full h-full rotate-y-180 bg-slate-800 rounded border border-white/20 flex items-center justify-center"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              <SafeImage
                src={card.img}
                className="w-full h-full object-contain p-1"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MemoryGame;
