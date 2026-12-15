/**
 * favoritesService: the Lichess players a logged-in user has starred (US-48, US-49).
 *
 * Stored under `chessiq:favorites:<userId>` (see userCollectionStore), newest first.
 * Plain TypeScript with no React, so it can be unit-tested directly.
 */
import type { FavoritePlayer } from "../types/dashboard";
import { createUserCollection } from "./userCollectionStore";

const favorites = createUserCollection<FavoritePlayer>({
    name: "favorites",
    // Lichess usernames aren't case-sensitive, and the store compares ids in lowercase.
    idOf: (item) => item.username,
    isValid: (value): value is FavoritePlayer => {
        const item = value as FavoritePlayer;
        return (
            typeof item === "object" &&
            item !== null &&
            typeof item.username === "string" &&
            typeof item.addedAt === "string"
        );
    },
});

export function getFavorites(userId: string): FavoritePlayer[] {
    return favorites.getAll(userId);
}

export function isFavorite(userId: string, username: string): boolean {
    return favorites.has(userId, username);
}

/** Stars a player (US-48). Adding them again just moves them to the top. Returns the new list. */
export function addFavorite(userId: string, username: string): FavoritePlayer[] {
    return favorites.add(userId, { username: username.trim(), addedAt: new Date().toISOString() });
}

/** Un-stars a player (US-49). Returns the new list. */
export function removeFavorite(userId: string, username: string): FavoritePlayer[] {
    return favorites.remove(userId, username);
}
