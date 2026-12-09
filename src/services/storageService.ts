/**
 * storageService: the ONE place in the app that reads and writes localStorage.
 *
 * Why wrap localStorage?
 *  - localStorage only stores strings, so these helpers convert values to and from JSON.
 *  - Every key gets a `chessiq:` prefix, so our data can't clash with other apps or
 *    libraries on the same domain, and it's easy to spot in DevTools → Application → Local Storage.
 *  - Reading never crashes: if the stored text is missing or isn't valid JSON (e.g. it
 *    was edited by hand), you get the fallback value instead of an exception.
 *
 * Other services (authService, and later favorites, saved comparisons and so on)
 * should use these helpers instead of calling localStorage directly.
 */
const PREFIX = 'chessiq:'

/**
 * Reads a value and parses it from JSON.
 * @param key      Key without the prefix, e.g. 'session'.
 * @param fallback What to return if the key is missing or the data is corrupted.
 *
 * `<T>` is a generic: the caller says what type it expects, e.g.
 * `readJSON<string[]>('favorites', [])`. Note that `as T` only tells TypeScript
 * to trust us; it does NOT check the data at runtime, so callers that need to be
 * safe (like authService.getSession) still validate what they get back.
 */
export function readJSON<T>(key: string, fallback: T): T {
    try {
        const raw = localStorage.getItem(PREFIX + key);
        // getItem returns null when the key doesn't exist.
        return raw === null ? fallback : (JSON.parse(raw) as T);
    }
    catch {
        // JSON.parse throws on invalid text such as "{bad json".
        return fallback;
    }
}


/** Converts any value to JSON text and saves it under the prefixed key. */
export function writeJSON(key: string, value: unknown): void {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

/** Deletes the prefixed key. Does nothing if the key doesn't exist. */
export function removeKey(key: string): void {
    localStorage.removeItem(PREFIX + key);
}
