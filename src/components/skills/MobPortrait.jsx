import React, { useEffect, useRef, useState } from 'react';
import SafeImage from '../ui/SafeImage';
import MobWithAura from '../ui/MobWithAura';
import { useSafeTimeout } from './games/useSafeTimeout';

/** The mob on the card, with its knockback when hit and the damage numbers. */
const MobPortrait = ({
  mobSrc,
  mobAura,
  displayName,
  displayNameWithAura,
  damageNumbers,
  bossHealing,
}) => {
  const later = useSafeTimeout();
  const [isHit, setIsHit] = useState(false);
  const prevDamageCount = useRef(0);

  useEffect(() => {
    if (damageNumbers.length > prevDamageCount.current) {
      setIsHit(true);
      later(() => setIsHit(false), 400);
    }
    prevDamageCount.current = damageNumbers.length;
  }, [damageNumbers, later]);

  return (
    <div className="relative z-10 flex items-center justify-center h-full max-h-[200px] w-full">
      {mobAura ? (
        <MobWithAura
          mobSrc={mobSrc}
          aura={mobAura}
          displayName={displayNameWithAura}
          size="100%"
          isHit={isHit}
          bossHealing={bossHealing}
        />
      ) : (
        <SafeImage
          key={displayName}
          src={mobSrc}
          alt={displayName}
          className={`
                                    relative z-10
                                    max-w-full max-h-full
                                    object-contain drop-shadow-[4px_4px_0_rgba(0,0,0,0.5)] transition-transform duration-100
                                    ${isHit ? 'animate-knockback' : bossHealing ? 'animate-shake' : 'animate-bob'}
                                    ${bossHealing ? 'brightness-150 hue-rotate-90' : ''}
                                `}
        />
      )}
      {damageNumbers.map((dmg) => (
        <div
          key={dmg.id}
          className="absolute text-5xl font-bold text-red-500 animate-bounce pointer-events-none whitespace-nowrap"
          style={{
            left: `calc(50% + ${dmg.x}px)`,
            top: `calc(50% + ${dmg.y}px)`,
            textShadow: '2px 2px 0 #000',
          }}
        >
          -{dmg.val}
        </div>
      ))}
    </div>
  );
};

export default MobPortrait;
