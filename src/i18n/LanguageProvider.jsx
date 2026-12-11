import React, { useMemo, useState } from 'react';
import {
  LanguageContext,
  STORAGE_KEY,
  detectLanguage,
  translate,
} from './index';

const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(() => detectLanguage());

  const value = useMemo(
    () => ({
      lang,
      setLang: (code) => {
        localStorage.setItem(STORAGE_KEY, code);
        setLangState(code);
      },
      t: (key, vars) => translate(lang, key, vars),
    }),
    [lang],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export default LanguageProvider;
