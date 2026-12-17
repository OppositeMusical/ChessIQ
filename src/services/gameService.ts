/**
 * gameService: downloads one game for the game viewer (/games/:gameId).
 *
 * Epic 10 (US-56, US-57): GameViewer used to call fetch() itself, so it skipped
 * apiClient's queue and rate-limit handling, and a failed download left a blank
 * page. Going through lichessJson gives it all of that. lichessJson also caches the
 * game, which is safe here: a finished game never changes.
 */
import { NotFoundError, lichessJson } from "./apiClient";
import type { LichessGame } from "../types/comparison";

export async function fetchGame(gameId: string): Promise<LichessGame> {
    try {
        return await lichessJson<LichessGame>(`/game/export/${encodeURIComponent(gameId)}?moves=true`);
    } catch (error) {
        // apiClient's 404 message ("Not found on Lichess.") doesn't say WHAT wasn't
        // found, so say it's the game, and how to get to a working one.
        if (error instanceof NotFoundError) {
            throw new Error("Lichess couldn't find this game. Check the link, or open the game from a player's game list.");
        }
        throw error;
    }
}
