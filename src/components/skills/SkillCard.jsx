import React, { useState, useCallback } from 'react';
import ReactDOM from 'react-dom';
import ParentalVerificationModal from '../ui/ParentalVerificationModal';
import BattleInfoPanel from './BattleInfoPanel';
import DifficultyAdjuster from './DifficultyAdjuster';
import MobPortrait from './MobPortrait';
import ChallengeArea from './games/ChallengeArea';
import MemoryGame from './games/MemoryGame';
import PatternsGame from './games/PatternsGame';
import {
  BASE_ASSETS,
  HOSTILE_MOBS,
  CHEST_BLOCKS,
  BOSS_MOBS,
  MINIBOSS_MOBS,
} from '../../constants/gameData';
import { calculateXPToLevel } from '../../utils/gameUtils';
import { AURA_ADJECTIVES } from '../../utils/mobDisplayUtils';
import { useTranslation } from '../../i18n';

const PRESTIGE_LEVEL_THRESHOLD = 20;

// [minimum level, level text color, card border], highest first
const LEVEL_STYLES = [
  [160, 'text-rainbow', 'border-netherite'],
  [140, 'text-gray-500', 'border-netherite'],
  [120, 'text-cyan-300', 'border-diamond'],
  [100, 'text-emerald-400', 'border-emerald'],
  [80, 'text-gray-200', 'border-iron'],
  [60, 'text-yellow-400', 'border-gold'],
  [40, 'text-stone-400', 'border-stone'],
  [20, 'text-amber-700', 'border-wood'],
];
const DEFAULT_LEVEL_STYLE = [0, 'text-white', 'border-stone-500'];

const darken = (hex) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.max(0, parseInt(hex.slice(i, i + 2), 16) - 40)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

// Action button colors follow the card gradient
const buttonStyleFor = (colorStyle) => {
  const [fromColor, toColor] =
    colorStyle?.background?.match(/#([a-fA-F0-9]{6})/g) || [];
  if (!toColor)
    return {
      background: 'linear-gradient(to bottom, #7e22ce, #581c87)',
      boxShadow: '0 6px 0 #581c87',
      borderColor: '#a855f7',
    };
  return {
    background: `linear-gradient(to bottom, ${fromColor}, ${toColor})`,
    boxShadow: `0 6px 0 ${darken(toColor)}`,
    borderColor: fromColor,
  };
};

// Cosmetic border chosen in the cosmetics drawer: 'solid' is locked to yellow, 'solid-picker' uses the custom color
const borderEffectFor = (selectedBorder, borderColor) => {
  if (!selectedBorder) return { effect: '', style: {} };
  if (selectedBorder === 'solid' || selectedBorder === 'solid-picker') {
    const color =
      selectedBorder === 'solid' ? '#FFD700' : borderColor || '#FFD700';
    return {
      effect: '',
      style: {
        borderColor: color,
        boxShadow: `0 0 20px ${color}, 0 0 40px ${color}`,
      },
    };
  }
  const tinted = selectedBorder === 'gradient' || selectedBorder === 'sparkle';
  return {
    effect: `border-effect-${selectedBorder}`,
    style: tinted ? { '--border-color': borderColor || '#FFD700' } : {},
  };
};

// Image of the card's mob; an unknown combat mob falls back to the Zombie
const mobFor = (skillId, mobName, themeMobs) => {
  if (skillId === 'memory')
    return { src: 'assets/skills/farm_icon.png', name: mobName };
  if (skillId === 'cleaning')
    return {
      src:
        CHEST_BLOCKS[mobName] ||
        themeMobs[mobName] ||
        BASE_ASSETS.axolotls.Pink,
      name: mobName,
    };
  const src =
    HOSTILE_MOBS[mobName] ||
    BOSS_MOBS[mobName] ||
    MINIBOSS_MOBS[mobName] ||
    themeMobs[mobName];
  return src
    ? { src, name: mobName }
    : { src: HOSTILE_MOBS.Zombie || BASE_ASSETS.axolotls.Pink, name: 'Zombie' };
};

const ProgressBar = ({ label, value, percent, height, fill }) => (
  <>
    <div className="flex justify-between text-gray-400 text-xs mb-1 uppercase">
      <span>{label}</span>
      <span>{value}</span>
    </div>
    <div
      className={`w-full ${height} bg-[#333] rounded-full overflow-hidden border-[#555] relative`}
    >
      <div
        className={`h-full bg-gradient-to-r ${fill}`}
        style={{ width: `${percent}%` }}
      ></div>
    </div>
  </>
);

const SkillCard = ({
  config,
  data,
  themeData,
  isCenter,
  isBattling,
  mobName,
  mobAura,
  challenge,
  isListening,
  spokenText,
  damageNumbers,
  onStartBattle,
  onEndBattle,
  onMathSubmit,
  onMicClick,
  difficulty,
  setDifficulty,
  unlockedDifficulty,
  selectedBorder,
  borderColor,
  bossHealing,
}) => {
  const { t } = useTranslation();
  const [showParentalModal, setShowParentalModal] = useState(false);

  const handleParentalVerified = useCallback(() => {
    setShowParentalModal(false);
    onMathSubmit(challenge?.answer);
  }, [onMathSubmit, challenge]);

  const hpPercent = Math.round(
    ((data.mobHealth || 100) / (data.mobMaxHealth || 100)) * 100,
  );
  const [, levelTextColor, levelBorder] =
    LEVEL_STYLES.find(([min]) => data.level >= min) || DEFAULT_LEVEL_STYLE;
  const border = borderEffectFor(isCenter && selectedBorder, borderColor);

  const baseSkillName = themeData.skills[config.id]?.name || config.name;
  // Theme-specific skill names stay as the theme defines them; only the default names are translated
  const skillName =
    baseSkillName === config.name
      ? t(`skillData.${config.id}.name`, { defaultValue: baseSkillName })
      : baseSkillName;
  const skillText = (field) =>
    t(`skillData.${config.id}.${field}`, { defaultValue: config[field] });

  const mob = mobFor(config.id, mobName, themeData.assets.mobs);
  const mobNameWithAura =
    isBattling && mobAura && AURA_ADJECTIVES[mobAura]
      ? `${AURA_ADJECTIVES[mobAura]} ${mob.name}`
      : mob.name;

  const isMemoryBattle = config.id === 'memory' && isBattling;
  const isBattlingCenter = isBattling && isCenter;
  const xpToLevel = calculateXPToLevel(difficulty, data.level);

  const games = {
    memory: () => (
      <MemoryGame
        difficulty={difficulty}
        cardBack={themeData.assets.cardBack}
        onWin={() => onMathSubmit('WIN')}
      />
    ),
    patterns: () => (
      <PatternsGame
        difficulty={difficulty}
        onRoundWon={(damage) => onMathSubmit('WIN', damage)}
      />
    ),
  };
  const game = games[config.id]?.() || (
    <ChallengeArea
      challengeType={config.challengeType}
      challenge={challenge}
      spokenText={spokenText}
      isListening={isListening}
      onMicClick={onMicClick}
      onSubmit={onMathSubmit}
      onCleaningDone={() => setShowParentalModal(true)}
    />
  );

  const battleBody = (
    <div className="flex flex-col h-full animate-in slide-in-from-bottom-10 duration-300">
      {isMemoryBattle ? (
        game
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center">
          {game}
        </div>
      )}
      {/* Current XP indicator - visible during battle */}
      <div className="mt-2 bg-[#1a1a1a] p-2 rounded border border-[#333]">
        <ProgressBar
          label="XP"
          value={`${data.xp} / ${xpToLevel}`}
          percent={Math.min(100, (data.xp / xpToLevel) * 100)}
          height="h-4 border"
          fill="from-green-600 to-green-400 transition-all duration-300"
        />
      </div>
    </div>
  );

  const idleBody = (
    <div className="flex-1 flex flex-col items-center justify-center">
      <p className="text-gray-400 text-center mb-4 px-2">
        {skillText('taskDescription')}
      </p>
      <button
        onClick={onStartBattle}
        style={buttonStyleFor(config.colorStyle)}
        className={`w-full text-white text-3xl font-bold py-6 rounded-lg active:shadow-none active:translate-y-[6px] transition-all border-2 uppercase tracking-wider`}
      >
        {skillText('actionName')}
      </button>
    </div>
  );

  const cardContent = (
    <div
      className={`bg-[#2b2b2b] border-4 rounded-lg overflow-visible flex flex-col transition-all duration-500 ${isCenter ? border.effect || levelBorder : 'border-stone-700'} w-[300px] h-[600px] ${!isBattlingCenter ? 'relative' : ''}`}
      style={isCenter ? border.style : {}}
    >
      {isCenter && data.level >= PRESTIGE_LEVEL_THRESHOLD && (
        <div className="gem-socket">
          <div className="gem-stone"></div>
        </div>
      )}
      {!isMemoryBattle && (
        <>
          <div
            className="h-[55%] relative flex items-center justify-center overflow-hidden rounded-t-sm"
            style={config.colorStyle}
          >
            <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
            {!isBattling && (
              <>
                <div className="absolute top-2 left-2 bg-black/50 px-2 py-1 rounded text-white border border-white/20 z-20">
                  <div className="text-xs text-gray-400 uppercase">
                    {skillName}
                  </div>
                  <div className="text-lg leading-none">
                    {skillText('fantasyName')}
                  </div>
                </div>
                <div className="absolute top-2 right-2 z-20">
                  <div
                    className={`bg-black/60 px-3 py-1 rounded border border-white/20 text-3xl font-bold ${levelTextColor}`}
                  >
                    Lvl {data.level}
                  </div>
                </div>
              </>
            )}
            <MobPortrait
              mobSrc={mob.src}
              mobAura={mobAura}
              displayName={mob.name}
              displayNameWithAura={mobNameWithAura}
              damageNumbers={damageNumbers}
              bossHealing={bossHealing}
            />
            {config.id !== 'memory' && !isBattling && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/70 px-6 py-2 rounded-full text-white border-2 border-white/30 text-xl font-bold tracking-wide z-10 shadow-lg whitespace-nowrap min-w-max">
                {mob.name}
              </div>
            )}
          </div>
          <div className="bg-[#1a1a1a] p-2 border-t-4 border-b-4 border-black relative">
            <ProgressBar
              label="HP"
              value={`${hpPercent}%`}
              percent={hpPercent}
              height="h-6 border-2"
              fill="from-red-600 to-red-500 transition-all duration-200"
            />
          </div>
        </>
      )}
      <div
        className={
          isMemoryBattle
            ? 'h-full bg-[#3a3a3a] p-4 flex flex-col relative rounded-lg'
            : 'flex-1 bg-[#3a3a3a] p-4 flex flex-col relative rounded-b-sm'
        }
      >
        {isBattling ? battleBody : idleBody}
      </div>
    </div>
  );

  const parentalModal = (
    <ParentalVerificationModal
      isOpen={showParentalModal}
      onClose={() => setShowParentalModal(false)}
      onVerified={handleParentalVerified}
    />
  );

  if (isBattlingCenter) {
    return (
      <>
        {ReactDOM.createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            onClick={onEndBattle}
          >
            <div
              className="flex items-center justify-center relative"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  transform: 'scale(1.5)',
                  transformOrigin: 'center center',
                }}
              >
                {cardContent}
              </div>
              {/* Side panel: 50% (center) + 225px (half of the scaled 450px card) + 30px gap */}
              {!['memory', 'cleaning'].includes(config.id) && (
                <div
                  className="absolute left-[calc(50%+225px+30px)] top-0"
                  style={{
                    transform: 'scale(1.5)',
                    transformOrigin: 'left top',
                  }}
                >
                  <BattleInfoPanel
                    targetName={mobNameWithAura}
                    skillName={skillName}
                    level={data.level}
                    levelTextColor={levelTextColor}
                    taskDescription={skillText('taskDescription')}
                    fantasyName={skillText('fantasyName')}
                  />
                </div>
              )}
            </div>
          </div>,
          document.body,
        )}
        {parentalModal}
      </>
    );
  }

  return (
    <div className="relative">
      {!isMemoryBattle &&
        config.id !== 'cleaning' &&
        unlockedDifficulty > 1 && (
          <DifficultyAdjuster
            difficulty={difficulty}
            unlockedDifficulty={unlockedDifficulty}
            setDifficulty={setDifficulty}
          />
        )}
      {cardContent}
      {parentalModal}
    </div>
  );
};

export default SkillCard;
