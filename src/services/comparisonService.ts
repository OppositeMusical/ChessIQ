/**
 * comparisonService: the Lichess data for comparing two players (Epic 8).
 *
 * Every request goes through apiClient, so they run one at a time and respect
 * Lichess's rate limits.
 */
import { NotFoundError, lichessFetch, lichessJson } from "./apiClient";
import { parseNdjson } from "../utils/ndjson";
import { validateUsername } from "./playerService";
import type { LichessUserResponse } from "../types/player";
import type { Crosstable, LichessGame, RatingHistorySeries } from "../types/comparison";
import { readJSON, writeJSON } from "./storageService";

/** Validation messages for the two-player form. {} = both names are fine. */
export interface ComparisonErrors {
    playerA?: string;
    playerB?: string;
}

/** Checks both usernames, and that they aren't the same player (US-40). */
export function validateComparison(playerA: string, playerB: string): ComparisonErrors {
    const errors: ComparisonErrors = {};
    const errorA = validateUsername(playerA);
    const errorB = validateUsername(playerB);
    if (errorA) errors.playerA = errorA;
    if (errorB) errors.playerB = errorB;

    // Lichess usernames aren't case-sensitive, so "Magnus" and "magnus" are the same player.
    if (!errorA && !errorB && playerA.trim().toLowerCase() === playerB.trim().toLowerCase()) {
        errors.playerB = "Choose a different player to compare with.";
    }
    return errors;
}

/** Loads one player's public profile, with a clear message if they don't exist. */
export async function fetchComparisonProfile(username: string): Promise<LichessUserResponse> {
    try {
        return await lichessJson<LichessUserResponse>(`/api/user/${encodeURIComponent(username)}`);
    } catch (error) {
        if (error instanceof NotFoundError) {
            throw new Error(`Player "${username}" was not found on Lichess.`);
        }
        throw error;
    }
}

/** Loads both profiles. They download one after the other (see apiClient). */
export function fetchComparisonProfiles(
    playerA: string,
    playerB: string,
): Promise<[LichessUserResponse, LichessUserResponse]> {
    return Promise.all([fetchComparisonProfile(playerA), fetchComparisonProfile(playerB)]);
}

/** Both players' rating histories, one series per game mode (US-42). */
export function fetchRatingHistories(
    playerA: string,
    playerB: string,
): Promise<[RatingHistorySeries[], RatingHistorySeries[]]> {
    const history = (username: string) =>
        lichessJson<RatingHistorySeries[]>(`/api/user/${encodeURIComponent(username)}/rating-history`);
    return Promise.all([history(playerA), history(playerB)]);
}

/** The head-to-head score between the two players (US-43). */
export function fetchCrosstable(playerA: string, playerB: string): Promise<Crosstable> {
    return lichessJson<Crosstable>(
        `/api/crosstable/${encodeURIComponent(playerA)}/${encodeURIComponent(playerB)}`,
    );
}

/** How many recent games to download per player. More = slower and closer to rate limits. */
export const RECENT_GAMES_LIMIT = 50;

/**
 * One player's most recent games, with opening names (US-44).
 * Lichess sends these as NDJSON (one game per line), not as a JSON array.
 */
export async function fetchRecentGames(username: string, max = RECENT_GAMES_LIMIT): Promise<LichessGame[]> {
    let localStorageKey = `${username}_recent_games_${max}`;

    let maybeCached = readJSON(localStorageKey, null);
    if (maybeCached !== null) {
        return parseNdjson<LichessGame>(maybeCached)
    }

    const response = await lichessFetch(
        `/api/games/user/${encodeURIComponent(username)}?max=${max}&opening=true&moves=false`,
        "application/x-ndjson",
    );
    if (!response.ok) {
        throw new Error(`Couldn't load ${username}'s games (HTTP ${response.status}).`);
    }

    let responseText = await response.text();

    writeJSON(localStorageKey, responseText);

    return parseNdjson<LichessGame>(responseText);
}

/** Both players' recent games. */
export function fetchRecentGamesForBoth(
    playerA: string,
    playerB: string,
): Promise<[LichessGame[], LichessGame[]]> {
    return Promise.all([fetchRecentGames(playerA), fetchRecentGames(playerB)]);
}
