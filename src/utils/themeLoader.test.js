import { describe, it, expect, vi } from 'vitest';
import {
  THEME_IDS,
  loadThemeManifest,
  loadAllThemeManifests,
} from './themeLoader';

describe('themeLoader (DEBT-12)', () => {
  it('loadThemeManifest fetches and parses theme.json', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'ocean', nameKey: 'themes.ocean' }),
    });
    const manifest = await loadThemeManifest('ocean', mockFetch);
    expect(mockFetch).toHaveBeenCalledWith('./themes/ocean/theme.json');
    expect(manifest).toEqual({ id: 'ocean', nameKey: 'themes.ocean' });
  });

  it('loadThemeManifest returns null on network or HTTP error', async () => {
    const failFetch = vi.fn().mockResolvedValue({ ok: false });
    expect(await loadThemeManifest('missing', failFetch)).toBeNull();

    const throwFetch = vi.fn().mockRejectedValue(new Error('network'));
    expect(await loadThemeManifest('broken', throwFetch)).toBeNull();
  });

  it('loadAllThemeManifests loads all configured themes and filters nulls', async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'minecraft' }),
      })
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: 'space' }) });

    const list = await loadAllThemeManifests(THEME_IDS, mockFetch);
    expect(list).toEqual([{ id: 'minecraft' }, { id: 'space' }]);
  });
});
