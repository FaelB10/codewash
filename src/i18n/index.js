/**
 * Translations. Every file in ./locales/ is a language: adding `de.json` adds German to the language menu,
 * no code change (see docs/HOW_TO_ADD_A_LANGUAGE.md). Missing keys fall back to English, then to `defaultValue`.
 */
import { createContext, useContext } from 'react';

const files = import.meta.glob('./locales/*.json', {
  eager: true,
  import: 'default',
});

export const MESSAGES = Object.fromEntries(
  Object.entries(files).map(([path, messages]) => [
    path.match(/([\w-]+)\.json$/)[1],
    messages,
  ]),
);
export const DEFAULT_LANGUAGE = 'en';
export const LANGUAGES = Object.keys(MESSAGES).map((code) => ({
  code,
  name: MESSAGES[code].languageName,
}));
export const STORAGE_KEY = 'language_v1';

const lookup = (lang, key) =>
  key.split('.').reduce((node, part) => node?.[part], MESSAGES[lang]);

/**
 * @param {string} lang - language code ('en', 'fr'...)
 * @param {string} key - dotted path in the locale file, e.g. 'settings.title'
 * @param {object} [vars] - values for {placeholders}; `defaultValue` is used when no language has the key
 */
export const translate = (lang, key, vars = {}) => {
  const text =
    lookup(lang, key) ??
    lookup(DEFAULT_LANGUAGE, key) ??
    vars.defaultValue ??
    key;
  return String(text).replace(/\{(\w+)\}/g, (match, name) =>
    name in vars ? vars[name] : match,
  );
};

/** Saved choice, else the system language when we have it, else English. */
export const detectLanguage = (
  storage = localStorage,
  systemLanguage = navigator.language,
) => {
  const saved = storage.getItem(STORAGE_KEY);
  if (saved && MESSAGES[saved]) return saved;
  const system = (systemLanguage || '').slice(0, 2).toLowerCase();
  return MESSAGES[system] ? system : DEFAULT_LANGUAGE;
};

export const LanguageContext = createContext({
  lang: DEFAULT_LANGUAGE,
  setLang: () => {},
  t: (key, vars) => translate(DEFAULT_LANGUAGE, key, vars),
});

/** const { t, lang, setLang } = useTranslation(); */
export const useTranslation = () => useContext(LanguageContext);
