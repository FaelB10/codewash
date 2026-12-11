import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearErrorLog,
  formatErrorLog,
  getErrorLog,
  installErrorLog,
  recordError,
} from './errorLog';

beforeEach(() => {
  clearErrorLog();
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-11-18T10:00:00Z'));
  return () => vi.useRealTimers();
});

describe('errorLog', () => {
  it('records level, time and message (Error -> stack)', () => {
    const err = new Error('boom');
    recordError('warn', 'Failed to parse:', err);
    expect(getErrorLog()).toEqual([
      {
        time: '2026-11-18T10:00:00.000Z',
        level: 'warn',
        message: `Failed to parse: ${err.stack}`,
      },
    ]);
  });

  it('uses the message when an Error has no stack', () => {
    const err = new Error('no stack');
    err.stack = undefined;
    recordError('error', err);
    expect(getErrorLog()[0].message).toBe('no stack');
  });

  it('keeps only the last 200 entries', () => {
    for (let i = 0; i < 205; i++) recordError('warn', i);
    const log = getErrorLog();
    expect(log).toHaveLength(200);
    expect(log[0].message).toBe('5');
  });

  it('formats one line per entry, or a placeholder when empty', () => {
    expect(formatErrorLog()).toBe('No errors recorded.');
    recordError('error', 'a');
    recordError('warn', 'b');
    expect(formatErrorLog()).toBe(
      '2026-11-18T10:00:00.000Z [error] a\n2026-11-18T10:00:00.000Z [warn] b',
    );
  });

  it('getErrorLog returns a copy', () => {
    recordError('warn', 'x');
    getErrorLog().pop();
    expect(getErrorLog()).toHaveLength(1);
  });
});

describe('installErrorLog', () => {
  const setup = () => {
    const con = { warn: vi.fn(), error: vi.fn() };
    const target = new EventTarget();
    const [warn, error] = [con.warn, con.error];
    installErrorLog(target, con);
    return { con, target, warn, error };
  };

  it('records console.warn / console.error and still prints them', () => {
    const { con, warn, error } = setup();
    con.warn('careful', 1);
    con.error('broken');
    expect(warn).toHaveBeenCalledWith('careful', 1);
    expect(error).toHaveBeenCalledWith('broken');
    expect(getErrorLog().map((e) => [e.level, e.message])).toEqual([
      ['warn', 'careful 1'],
      ['error', 'broken'],
    ]);
  });

  it('records uncaught errors and unhandled rejections', () => {
    const { target } = setup();
    const uncaught = Object.assign(new Event('error'), {
      error: undefined,
      message: 'Script error.',
    });
    const rejection = Object.assign(new Event('unhandledrejection'), {
      reason: 'nope',
    });
    target.dispatchEvent(uncaught);
    target.dispatchEvent(rejection);
    expect(getErrorLog().map((e) => [e.level, e.message])).toEqual([
      ['uncaught', 'Script error.'],
      ['unhandled-rejection', 'nope'],
    ]);
  });

  it('prefers the Error object of an uncaught error', () => {
    const { target } = setup();
    const err = new Error('real');
    target.dispatchEvent(
      Object.assign(new Event('error'), { error: err, message: 'ignored' }),
    );
    expect(getErrorLog()[0].message).toBe(err.stack);
  });

  it('defaults to window and console', () => {
    const [warn, error, add] = [console.warn, console.error, vi.fn()];
    vi.stubGlobal('window', { addEventListener: add });
    installErrorLog();
    expect(add).toHaveBeenCalledTimes(2);
    expect(console.warn).not.toBe(warn);
    Object.assign(console, { warn, error });
    vi.unstubAllGlobals();
  });
});
