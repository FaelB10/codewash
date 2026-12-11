// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import LanguageProvider from '../../i18n/LanguageProvider';
import LanguageMenu from './LanguageMenu';
import { STORAGE_KEY } from '../../i18n';

vi.mock('../../utils/soundManager', () => ({ playClick: vi.fn() }));

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const renderMenu = () =>
  render(
    <LanguageProvider>
      <LanguageMenu style={{ top: 0 }} />
    </LanguageProvider>,
  );

describe('LanguageMenu', () => {
  it('opens the list of languages, switches language and remembers it', () => {
    localStorage.setItem(STORAGE_KEY, 'en');
    renderMenu();
    const button = screen.getByRole('button', { name: 'Language' });
    expect(screen.queryByRole('listbox')).toBeNull();

    fireEvent.click(button);
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(
      expect.arrayContaining(['English', 'Français']),
    );
    expect(screen.getByRole('option', { selected: true }).textContent).toBe(
      'English',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Français' }));
    expect(localStorage.getItem(STORAGE_KEY)).toBe('fr');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(screen.getByRole('button', { name: 'Langue' })).toBeTruthy();
  });

  it('starts in the saved language', () => {
    localStorage.setItem(STORAGE_KEY, 'fr');
    renderMenu();
    fireEvent.click(screen.getByRole('button', { name: 'Langue' }));
    expect(screen.getByRole('option', { selected: true }).textContent).toBe(
      'Français',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Langue' }));
    expect(screen.queryByRole('listbox')).toBeNull();
  });
});
