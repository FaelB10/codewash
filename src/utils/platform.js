export const defaultClock = {
  now: () => Date.now(),
  todayISO: () => new Date().toISOString().split('T')[0],
};

export const defaultRandom = () => Math.random();

export const defaultStorage = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
  removeItem: (key) => localStorage.removeItem(key),
};
