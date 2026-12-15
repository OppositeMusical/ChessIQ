/**
 * userCollectionStore: a reusable "list of things saved per app user" in localStorage.
 *
 * Epic 9 needs three lists that all behave the same way: favorite players,
 * bookmarked games and rating goals. Each must
 *   - belong to ONE logged-in user (so demo accounts don't see each other's data),
 *   - survive logout, refresh and closing the browser (US-51),
 *   - ignore duplicates (adding again just moves the item to the top),
 *   - never crash on corrupted storage.
 *
 * Instead of writing that logic three times, createUserCollection() builds it once
 * and each service (favoritesService, bookmarkService, goalService) configures it.
 *
 * Storage layout (storageService adds the `chessiq:` prefix):
 *   chessiq:<name>:<userId>  →  T[]   newest first
 *
 * Why this gives persistence "between sessions" (US-51): the data is keyed by the
 * user's permanent id, NOT by the session. Logging out deletes only `chessiq:session`;
 * these keys stay, so the next login (even days later) reads the same lists again.
 */
import { readJSON, writeJSON } from "./storageService";

export interface UserCollectionOptions<T> {
    /** Storage name, e.g. "favorites" → chessiq:favorites:<userId>. */
    name: string;
    /** The value that makes two items "the same", e.g. the username. Compared case-insensitively. */
    idOf: (item: T) => string;
    /**
     * Checks a stored value really has the right shape. localStorage can be edited by
     * hand in DevTools, so stored data is validated instead of trusted. Returning
     * `value is T` (a "type guard") tells TypeScript the item is a T when it's true.
     */
    isValid: (value: unknown) => value is T;
    /** Optional cap on the list length; the oldest items are dropped first. */
    max?: number;
}

export interface UserCollection<T> {
    getAll(userId: string): T[];
    has(userId: string, id: string): boolean;
    /** Adds the item at the top (replacing any item with the same id). Returns the new list. */
    add(userId: string, item: T): T[];
    /** Removes the item with this id, if there is one. Returns the new list. */
    remove(userId: string, id: string): T[];
}

export function createUserCollection<T>({ name, idOf, isValid, max }: UserCollectionOptions<T>): UserCollection<T> {
    const keyFor = (userId: string) => `${name}:${userId}`;
    // Lowercase so "Magnus" and "magnus" count as the same item.
    const norm = (id: string) => id.trim().toLowerCase();

    function getAll(userId: string): T[] {
        // Read as `unknown` because we don't trust it yet, then keep only valid items.
        const stored = readJSON<unknown>(keyFor(userId), []);
        return Array.isArray(stored) ? stored.filter(isValid) : [];
    }

    function save(userId: string, list: T[]): T[] {
        try {
            writeJSON(keyFor(userId), list);
        } catch {
            // setItem throws when storage is full or blocked (some private-browsing
            // modes). The change then only lasts until the page reloads, but the
            // app keeps working instead of crashing.
        }
        return list;
    }

    // Everything except the item with this id.
    const without = (list: T[], id: string) => list.filter((item) => norm(idOf(item)) !== norm(id));

    return {
        getAll,
        has: (userId, id) => getAll(userId).some((item) => norm(idOf(item)) === norm(id)),
        add(userId, item) {
            const updated = [item, ...without(getAll(userId), idOf(item))];
            // slice(0, undefined) keeps the whole list, so no cap = unlimited.
            return save(userId, updated.slice(0, max));
        },
        remove: (userId, id) => save(userId, without(getAll(userId), id)),
    };
}
