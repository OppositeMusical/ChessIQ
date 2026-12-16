/**
 * openingService: downloads the games behind the opening analytics (Epic 6).
 *
 * Why not reuse comparisonService.fetchRecentGames? That one asks Lichess for
 * `moves=false` to keep the download small. The heatmap (US-32) and playing style
 * (US-33) need the moves, so this is a separate request with `moves=true`.
 */
import { lichessFetch } from "./apiClient";
import { parseNdjson } from "../utils/ndjson";
import type { LichessGame } from "../types/comparison";

/**
 * How many recent games to analyse. Lichess sends about 25 games a second, so 100
 * takes around 4 seconds: enough games to be useful without a long wait.
 */
export const ANALYSIS_GAMES_LIMIT = 100;

// The normal time controls. Listing them leaves out variants such as Atomic, whose
// rules would make the results misleading, so they don't use up the 100 games.
const STANDARD_PERFS = "ultraBullet,bullet,blitz,rapid,classical,correspondence";

/**
 * Downloads already started this session, by lowercase username. It stores the
 * PROMISE, not the finished games, so two requests at the same time (React's
 * StrictMode runs effects twice in development) share one download.
 *
 * It's kept in memory, not localStorage: 100 games with moves are large, and
 * reloading the page should show newly played games.
 */
const downloads = new Map<string, Promise<LichessGame[]>>();

/** The player's most recent standard games, including their moves and opening names. */
export function fetchGamesForAnalysis(username: string): Promise<LichessGame[]> {
    const key = username.toLowerCase();
    const existing = downloads.get(key);
    if (existing) return existing;

    const download = downloadGames(username);
    downloads.set(key, download);
    // Forget a failed download, so trying again sends a new request.
    download.catch(() => downloads.delete(key));
    return download;
}

async function downloadGames(username: string): Promise<LichessGame[]> {
    const query = `max=${ANALYSIS_GAMES_LIMIT}&opening=true&moves=true&perfType=${STANDARD_PERFS}`;
    // lichessFetch queues the request and handles rate limits (see apiClient).
    const response = await lichessFetch(
        `/api/games/user/${encodeURIComponent(username)}?${query}`,
        "application/x-ndjson",
    );
    if (response.status === 404) {
        // The export can also answer 404 when Lichess refuses the request, so the
        // message doesn't claim for certain that the player doesn't exist.
        throw new Error(`Lichess couldn't find games for "${username}". Check the username, or try again.`);
    }
    if (!response.ok) {
        throw new Error(`Couldn't load ${username}'s games (HTTP ${response.status}).`);
    }
    return parseNdjson<LichessGame>(await response.text());
}

/** Forgets every download. Tests call this so they can't affect each other. */
export function resetOpeningDownloads(): void {
    downloads.clear();
}
