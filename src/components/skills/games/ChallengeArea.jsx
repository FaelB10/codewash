import React, { useEffect, useState } from 'react';
import { Mic } from 'lucide-react';
import SafeImage from '../../ui/SafeImage';
import { HOMOPHONES } from '../../../constants/gameData';
import { useTranslation } from '../../../i18n';
import MathInput from './MathInput';
import WritingInput from './WritingInput';

// Voice recognition constants
const MIN_SPOKEN_TEXT_LENGTH = 2;
// App puts these English statuses in spokenText; they are translated only when displayed
const MIC_STATUS_KEYS = {
  'Listening...': 'mic.listening',
  'Mic Off': 'mic.off',
  'Mic permission denied': 'mic.denied',
  'Mic not available': 'mic.unavailable',
};

// A spoken word is wrong when it is a real attempt that matches neither the answer nor a homophone
const isWrongReading = (spoken, answer) =>
  Boolean(answer) &&
  Boolean(spoken) &&
  spoken !== 'Listening...' &&
  spoken !== 'Mic Off' &&
  spoken.length >= MIN_SPOKEN_TEXT_LENGTH &&
  spoken !== answer &&
  !HOMOPHONES[answer]?.includes(spoken);

/** Battle area of the reading, math, writing and cleaning skills: the question and how to answer it. */
const ChallengeArea = ({
  challengeType,
  challenge,
  spokenText,
  isListening,
  onMicClick,
  onSubmit,
  onCleaningDone,
}) => {
  const { t } = useTranslation();
  const [isReadingWrong, setIsReadingWrong] = useState(false);
  const [lastSpokenText, setLastSpokenText] = useState(spokenText);

  // A new wrong spoken word flashes the word box red (state adjusted during render, no effect needed)
  if (spokenText !== lastSpokenText) {
    setLastSpokenText(spokenText);
    if (
      challengeType === 'reading' &&
      isWrongReading(spokenText, challenge?.answer)
    )
      setIsReadingWrong(true);
  }
  useEffect(() => {
    if (!isReadingWrong) return undefined;
    const id = setTimeout(() => setIsReadingWrong(false), 500);
    return () => clearTimeout(id);
  }, [isReadingWrong, lastSpokenText]);

  const micStatus = spokenText
    ? MIC_STATUS_KEYS[spokenText]
      ? t(MIC_STATUS_KEYS[spokenText])
      : spokenText
    : t(isListening ? 'mic.listening' : 'mic.off');

  return (
    <>
      <div
        className={`flex-1 bg-black/40 rounded border-2 flex items-center justify-center mb-3 p-2 relative overflow-hidden w-full ${isReadingWrong ? 'border-red-500 bg-red-900/30 animate-shake' : 'border-[#555]'}`}
      >
        {challengeType === 'writing' ? (
          <div className="flex items-center justify-center gap-2">
            {challenge?.images?.map((img, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && (
                  <span className="text-3xl text-yellow-400 font-bold">+</span>
                )}
                <SafeImage
                  src={img}
                  className="w-24 h-24 object-contain animate-bob"
                />
              </React.Fragment>
            ))}
          </div>
        ) : (
          <span
            className="text-white font-bold tracking-wider px-2"
            style={{
              fontSize: 'clamp(1rem, 8vw, 2.5rem)',
              maxWidth: '100%',
              wordBreak: 'break-word',
              textAlign: 'center',
              lineHeight: '1.2',
            }}
          >
            {challenge?.question.replace('Write: ', '') || ''}
          </span>
        )}
        {challengeType === 'reading' && (
          <div
            className={`absolute bottom-1 text-xs ${isReadingWrong ? 'text-red-400' : 'text-gray-400'}`}
          >
            {micStatus}
          </div>
        )}
      </div>
      {challengeType === 'math' && (
        <MathInput
          key={challenge?.question}
          answer={challenge?.answer}
          onSubmit={onSubmit}
        />
      )}
      {challengeType === 'writing' && (
        <WritingInput
          key={challenge?.question}
          answer={challenge?.answer}
          onSubmit={onSubmit}
        />
      )}
      {challengeType === 'reading' && (
        <>
          <button
            onClick={onMicClick}
            className={`w-full text-center p-2 rounded border-2 transition-colors flex items-center justify-center gap-2 ${isListening ? 'border-red-500 bg-red-900/20' : 'border-gray-600 hover:bg-white/10'}`}
          >
            {isListening ? (
              <Mic className="inline animate-pulse text-red-500" />
            ) : (
              <>
                <Mic className="inline text-gray-500" />
                <span className="text-xs uppercase font-bold text-stone-400">
                  {t('mic.tapToSpeak')}
                </span>
              </>
            )}
          </button>
          <button
            onClick={() => onSubmit(challenge?.answer)}
            className="mt-auto text-xs text-gray-500 underline hover:text-white self-center"
          >
            {t('game.skip')}
          </button>
        </>
      )}
      {challengeType === 'cleaning' && (
        <button
          onClick={onCleaningDone}
          className="w-full bg-green-600 hover:bg-green-500 text-white text-3xl font-bold py-4 rounded shadow-[0_4px_0_#166534] active:shadow-none active:translate-y-[4px] transition-all"
        >
          {t('game.complete')}
        </button>
      )}
    </>
  );
};

export default ChallengeArea;
