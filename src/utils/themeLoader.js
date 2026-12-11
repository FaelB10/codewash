export const THEME_IDS = ['minecraft', 'fantasy', 'space'];

/**
 * Load a theme manifest from public/themes/<id>/theme.json.
 * Falls back to null if fetch fails or returns non-OK.
 */
export const loadThemeManifest = async (themeId, fetchFn = fetch) => {
  try {
    const res = await fetchFn(`./themes/${themeId}/theme.json`);
    if (!res || !res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
};

export const loadAllThemeManifests = async (
  ids = THEME_IDS,
  fetchFn = fetch,
) => {
  const results = await Promise.all(
    ids.map((id) => loadThemeManifest(id, fetchFn)),
  );
  return results.filter(Boolean);
};
