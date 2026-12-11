// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import LoadingScreen from './LoadingScreen';

const addImage = (complete) => {
  const img = document.createElement('img');
  Object.defineProperty(img, 'complete', {
    value: complete,
    configurable: true,
  });
  document.body.appendChild(img);
  return img;
};
const tick = (ms = 100) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  document.body.innerHTML = '';
  vi.useRealTimers();
});

describe('LoadingScreen', () => {
  it('shows the share of loaded images, then disappears when all are loaded', () => {
    addImage(true);
    const pending = addImage(false);
    render(<LoadingScreen />);
    tick();
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe(
      '50',
    );
    expect(screen.getByText('50 %')).toBeTruthy();
    Object.defineProperty(pending, 'complete', { value: true });
    tick();
    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  it('waits while the page has no image yet', () => {
    render(<LoadingScreen />);
    tick(500);
    expect(screen.getByText('0 %')).toBeTruthy();
  });

  it('never blocks the game: it gives up after the timeout', () => {
    addImage(false);
    render(<LoadingScreen timeoutMs={1000} />);
    tick(900);
    expect(screen.getByRole('progressbar')).toBeTruthy();
    tick(200);
    expect(screen.queryByRole('progressbar')).toBeNull();
  });
});
