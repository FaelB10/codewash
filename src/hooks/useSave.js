import { defaultStorage } from '../utils/platform';
import { getDefaultStats } from '../utils/achievementUtils';

export const getStorageKey = (profileId) => `heroSkills_v23_p${profileId}`;

/**
 * Safely parse JSON from storage, returning fallback on null or syntax errors (DEBT-07).
 */
export const safeJsonParse = (raw, fallback, label = 'JSON') => {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (e) {
    console.warn(`Failed to parse ${label}:`, e);
    return fallback;
  }
};

export const readProfileRaw = (profileId, storage = defaultStorage) => {
  let saved = storage.getItem(getStorageKey(profileId));
  if (!saved && profileId === 1) {
    saved = storage.getItem('heroSkills_v23');
  }
  return saved;
};

export const loadProfileTheme = (profileId, storage = defaultStorage) => {
  const data = safeJsonParse(readProfileRaw(profileId, storage), null, 'theme');
  return data?.theme || 'minecraft';
};

export const loadProfileStats = (profileId, storage = defaultStorage) => {
  const data = safeJsonParse(readProfileRaw(profileId, storage), null, 'stats');
  if (data?.stats) {
    return { ...getDefaultStats(), ...data.stats };
  }
  return getDefaultStats();
};
