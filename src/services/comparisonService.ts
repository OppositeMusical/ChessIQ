/**
 * comparisonService: the Lichess data for comparing two players (Epic 8).
 *
 * Every request goes through apiClient, so they run one at a time and respect
 * Lichess's rate limits.
 */

import { NotFoundError, lichessJson } from "./apiClient";
import { validateUsername } from "./playerService";
import type { LichessUserResponse } from "../types/player";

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
    if(errorA) errors.playerA = errorA;
    if(errorB) errors.playerB = errorB;

    // Lichess usernames aren't case-sensitive, so "Magnus" and "magnus" are the same player.
    if(!errorA && !errorB && playerA.trim().toLowerCase() === playerB.trim().toLowerCase()) {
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
