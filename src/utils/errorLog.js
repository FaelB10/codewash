/**
 * Error log (DEBT-19): errors used to end up only in the console, invisible to players and to us.
 * installErrorLog() keeps the last warnings / errors in memory so a bug report can attach them.
 */

const MAX_ENTRIES = 200;
let entries = [];

const toText = (value) =>
  value instanceof Error ? value.stack || value.message : String(value);

export const recordError = (level, ...args) => {
  entries.push({
    time: new Date().toISOString(),
    level,
    message: args.map(toText).join(' '),
  });
  if (entries.length > MAX_ENTRIES) entries = entries.slice(-MAX_ENTRIES);
};

export const getErrorLog = () => [...entries];

export const clearErrorLog = () => {
  entries = [];
};

export const formatErrorLog = () =>
  entries.map((e) => `${e.time} [${e.level}] ${e.message}`).join('\n') ||
  'No errors recorded.';

/**
 * Record console.warn / console.error calls and uncaught errors, without hiding them from the console.
 * @param {Window} target - where 'error' / 'unhandledrejection' are listened to
 * @param {Console} con - console to wrap
 */
export const installErrorLog = (target = window, con = console) => {
  for (const level of ['warn', 'error']) {
    const original = con[level].bind(con);
    con[level] = (...args) => {
      recordError(level, ...args);
      original(...args);
    };
  }
  target.addEventListener('error', (e) =>
    recordError('uncaught', e.error ?? e.message),
  );
  target.addEventListener('unhandledrejection', (e) =>
    recordError('unhandled-rejection', e.reason),
  );
};
