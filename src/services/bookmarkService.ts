/**
 * bookmarkService: Lichess games a logged-in user has bookmarked to study later (US-50).
 *
 * Stored under `chessiq:bookmarks:<userId>` (see userCollectionStore), newest first.
 *
 * Any page that shows a game (game history, the game viewer) can bookmark it with
 * <BookmarkGameButton>, which calls this service. It only needs the game's id and
 * players, so it doesn't depend on how those pages load their games.
 */
import type { GameBookmark } from "../types/dashboard";
import { createUserCollection } from "./userCollectionStore";

// localStorage holds roughly 5 MB per site. A cap keeps a heavy user's list small
// and fast to read; the oldest bookmarks are dropped first.
export const MAX_BOOKMARKS = 200;

const bookmarks = createUserCollection<GameBookmark>({
    name: "bookmarks",
    idOf: (item) => item.gameId,
    isValid: (value): value is GameBookmark => {
        const item = value as GameBookmark;
        return (
            typeof item === "object" &&
            item !== null &&
            typeof item.gameId === "string" &&
            typeof item.white === "string" &&
            typeof item.black === "string" &&
            typeof item.savedAt === "string"
        );
    },
    max: MAX_BOOKMARKS,
});

/** What a page passes in to bookmark a game: everything except the save time. */
export type GameToBookmark = Omit<GameBookmark, "savedAt">;

export function getBookmarks(userId: string): GameBookmark[] {
    return bookmarks.getAll(userId);
}

export function isBookmarked(userId: string, gameId: string): boolean {
    return bookmarks.has(userId, gameId);
}

/** Bookmarks a game. Bookmarking it again moves it to the top. Returns the new list. */
export function addBookmark(userId: string, game: GameToBookmark): GameBookmark[] {
    return bookmarks.add(userId, { ...game, savedAt: new Date().toISOString() });
}

export function removeBookmark(userId: string, gameId: string): GameBookmark[] {
    return bookmarks.remove(userId, gameId);
}
