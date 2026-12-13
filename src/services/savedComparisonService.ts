/**
 * savedComparisonService: comparisons a logged-in user has saved (US-45).
 *
 * Each user's list is stored separately under `chessiq:comparisons:<userId>`, so
 * demo accounts in the same browser don't see each other's saved comparisons.
 * Newest first. "A vs B" and "B vs A" count as the same comparison.
 */
import type { SavedComparison } from "../types/comparison";
import { readJSON, writeJSON } from "./storageService";

const keyFor = (userId: string) => `comparisons:${userId}`;

/** The same for "Magnus"/"hikaru" and "Hikaru"/"magnus", so the order and case don't matter. */
function pairKey(playerA: string, playerB: string): string {
    return [playerA.toLowerCase(), playerB.toLowerCase()].sort().join("|");
}

// Checks one stored item really is a SavedComparison (localStorage can be edited by hand).
function isSavedComparison(value: unknown): value is SavedComparison {
    const item = value as SavedComparison;
    return (
        typeof item === "object" &&
        item !== null &&
        typeof item.playerA === "string" &&
        typeof item.playerB === "string" &&
        typeof item.savedAt === "string"
    );
}

export function getSavedComparisons(userId: string): SavedComparison[] {
    const stored = readJSON<unknown>(keyFor(userId), []);
    return Array.isArray(stored) ? stored.filter(isSavedComparison) : [];
}

export function isComparisonSaved(userId: string, playerA: string, playerB: string): boolean {
    const key = pairKey(playerA, playerB);
    return getSavedComparisons(userId).some((item) => pairKey(item.playerA, item.playerB) === key);
}

/** Saves the comparison (moving it to the top if it was already saved). Returns the new list. */
export function saveComparison(userId: string, playerA: string, playerB: string): SavedComparison[] {
    const others = removeFromList(getSavedComparisons(userId), playerA, playerB);
    const updated = [{ playerA, playerB, savedAt: new Date().toISOString() }, ...others];
    writeJSON(keyFor(userId), updated);
    return updated;
}

/** Removes the comparison. Returns the new list. */
export function removeSavedComparison(userId: string, playerA: string, playerB: string): SavedComparison[] {
    const updated = removeFromList(getSavedComparisons(userId), playerA, playerB);
    writeJSON(keyFor(userId), updated);
    return updated;
}

function removeFromList(list: SavedComparison[], playerA: string, playerB: string): SavedComparison[] {
    const key = pairKey(playerA, playerB);
    return list.filter((item) => pairKey(item.playerA, item.playerB) !== key);
}
