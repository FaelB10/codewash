import React, { useState } from 'react';
import { Languages } from 'lucide-react';
import { LANGUAGES, useTranslation } from '../../i18n';
import { playClick } from '../../utils/soundManager';

/** Main-menu button that opens the list of available languages. */
const LanguageMenu = ({ style }) => {
  const { t, lang, setLang } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const choose = (code) => {
    setLang(code);
    setIsOpen(false);
    playClick();
  };

  return (
    <div className="absolute z-40" style={style}>
      <button
        onClick={() => {
          setIsOpen((open) => !open);
          playClick();
        }}
        className="bg-stone-800/90 text-white p-3 rounded-lg border-2 border-stone-600 hover:bg-stone-700 transition-all shadow-lg"
        aria-label={t('language.button')}
        title={t('language.button')}
        aria-expanded={isOpen}
      >
        <Languages size={48} />
      </button>
      {isOpen && (
        <ul
          role="listbox"
          aria-label={t('language.button')}
          className="absolute right-0 mt-2 min-w-40 bg-stone-900 border-2 border-stone-600 rounded-lg shadow-2xl overflow-hidden"
        >
          {LANGUAGES.map(({ code, name }) => (
            <li key={code} role="option" aria-selected={code === lang}>
              <button
                onClick={() => choose(code)}
                className={`w-full text-left px-4 py-2 text-xl text-white hover:bg-stone-700 ${code === lang ? 'bg-stone-700 font-bold' : ''}`}
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LanguageMenu;
