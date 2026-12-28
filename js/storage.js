const FAVORITES_KEY = 'world_explorer_favorites';
const THEME_KEY = 'world_explorer_theme';

export function getFavorites() {
  try {
    const saved = localStorage.getItem(FAVORITES_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(codes) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(codes));
}

export function toggleFavorite(cca3) {
  const favorites = getFavorites();
  const exists = favorites.includes(cca3);
  const updated = exists
    ? favorites.filter((code) => code !== cca3)
    : [...favorites, cca3];

  saveFavorites(updated);
  return updated;
}

export function getTheme() {
  return localStorage.getItem(THEME_KEY) || 'light';
}

export function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}