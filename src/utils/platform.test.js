// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { defaultClock, defaultRandom, defaultStorage } from './platform';

describe('platform defaults', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('defaultClock.now returns a timestamp and todayISO returns YYYY-MM-DD', () => {
    expect(typeof defaultClock.now()).toBe('number');
    expect(defaultClock.todayISO()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('defaultRandom returns a number in [0, 1)', () => {
    const val = defaultRandom();
    expect(val).toBeGreaterThanOrEqual(0);
    expect(val).toBeLessThan(1);
  });

  it('defaultStorage delegates to localStorage', () => {
    defaultStorage.setItem('test_key', 'hello');
    expect(defaultStorage.getItem('test_key')).toBe('hello');
    defaultStorage.removeItem('test_key');
    expect(defaultStorage.getItem('test_key')).toBeNull();
  });
});
