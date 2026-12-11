import React, { useRef, useState } from 'react';
import { playFail } from '../../../utils/soundManager';
import { useSafeTimeout } from './useSafeTimeout';

/** Math answer: one slot per digit. A full wrong answer shakes, reports 'WRONG' and clears. */
const MathInput = ({ answer, onSubmit }) => {
  const expected = String(answer);
  const later = useSafeTimeout();
  const inputRef = useRef(null);
  const [value, setValue] = useState('');
  const [isWrong, setIsWrong] = useState(false);

  const handleChange = (e) => {
    const val = e.target.value.replace(/[^0-9-]/g, '');
    setValue(val);
    if (val === expected) {
      onSubmit(val);
      setValue('');
    } else if (val.length === expected.length) {
      setIsWrong(true);
      playFail();
      onSubmit('WRONG');
      later(() => {
        setIsWrong(false);
        setValue('');
        later(() => inputRef.current?.focus(), 10);
      }, 500);
    }
  };

  return (
    <div className="relative w-full flex justify-center">
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={value}
        onChange={handleChange}
        className="absolute inset-0 opacity-0 cursor-pointer"
        autoFocus
        maxLength={expected.length}
        disabled={isWrong}
      />
      <div className={`flex gap-2 ${isWrong ? 'animate-shake' : ''}`}>
        {expected.split('').map((char, i) => (
          <div
            key={i}
            className={`w-10 h-12 border-b-4 flex items-center justify-center text-2xl font-mono font-bold text-white bg-black/20 rounded-t ${isWrong ? 'border-red-500 bg-red-900/30' : i < value.length ? 'border-green-500' : 'border-gray-600'}`}
          >
            {value[i] || ''}
          </div>
        ))}
      </div>
    </div>
  );
};

export default MathInput;
