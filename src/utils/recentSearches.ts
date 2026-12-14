const STORAGE_KEY = "chessiq_recent_searches";
const MAX_RECENT = 5;

export function getRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item) => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function addRecentSearch(username: string): string[] {
  const trimmed = username.trim();
  if (!trimmed) return getRecentSearches();

  const existing = getRecentSearches();
  // Remove any case-insensitive duplicate, then put the newest search first
  const filtered = existing.filter(
    (item) => item.toLowerCase() !== trimmed.toLowerCase(),
  );
  const updated = [trimmed, ...filtered].slice(0, MAX_RECENT);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota or private-browsing errors
  }

  return updated;
}

export function removeRecentSearch(username: string): string[] {
  const updated = getRecentSearches().filter(
    (item) => item.toLowerCase() !== username.toLowerCase(),
  );
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
}

export function clearRecentSearches(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
