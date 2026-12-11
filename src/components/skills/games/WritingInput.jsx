import React, { useRef, useState } from 'react';
import { playFail } from '../../../utils/soundManager';
import { useSafeTimeout } from './useSafeTimeout';

/** Spelling answer: uppercase, spaces ignored. A full wrong word shakes and clears. */
const WritingInput = ({ answer, onSubmit }) => {
  const expected = answer.replace(/\s/g, '');
  const later = useSafeTimeout();
  const inputRef = useRef(null);
  const [value, setValue] = useState('');
  const [isWrong, setIsWrong] = useState(false);

  const handleChange = (e) => {
    const val = e.target.value.toUpperCase().replace(/\s/g, '');
    setValue(val);
    if (val === expected) {
      onSubmit(val);
      setValue('');
    } else if (val.length === expected.length) {
      setIsWrong(true);
      playFail();
      later(() => {
        setIsWrong(false);
        setValue('');
        later(() => inputRef.current?.focus(), 10);
      }, 500);
    }
  };

  const slotSize =
    expected.length > 6 ? 'w-7 h-9 text-lg' : 'w-10 h-12 text-2xl';
  let inputIndex = 0;

  return (
    <div className="relative w-full flex justify-center">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleChange}
        className="absolute inset-0 opacity-0 cursor-pointer"
        autoFocus
        maxLength={expected.length}
        disabled={isWrong}
      />
      <div
        className={`flex gap-1 flex-wrap justify-center ${isWrong ? 'animate-shake' : ''}`}
      >
        {answer.split('').map((char, i) => {
          // A space is a gap between words; the other slots map to the typed letters in order
          if (char === ' ')
            return (
              <div
                key={i}
                className={expected.length > 6 ? 'w-7' : 'w-10'}
              ></div>
            );
          const index = inputIndex++;
          return (
            <div
              key={i}
              className={`${slotSize} border-b-4 flex items-center justify-center font-mono font-bold text-white bg-black/20 rounded-t ${isWrong ? 'border-red-500 bg-red-900/30' : index < value.length ? 'border-green-500' : 'border-gray-600'}`}
            >
              {value[index] || ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WritingInput;
