/**
 * comparisonStats: pure functions that turn Lichess data into comparison numbers.
 *
 * "Pure" means no React and no network: the same input always gives the same
 * output, which makes them easy to unit-test (tests/comparisonStats.test.ts).
 */
import { CORE_GAMES } from "../constants/playerModes";
import type { LichessUserResponse, PerfStat } from "../types/player";
import type { RatingRow } from "../types/comparison";

/** The perf if the player has played at least one game in it, otherwise undefined. */
function played(perf?: PerfStat): PerfStat | undefined {
    return perf && perf.games > 0 ? perf : undefined;
}

/**
 * One row per game mode that at least one of the players has played (US-41).
 * Modes neither player has played are left out.
 */
export function buildRatingRows(a: LichessUserResponse, b: LichessUserResponse): RatingRow[] {
    return CORE_GAMES.flatMap((mode) => {
        const perfA = played(a.perfs?.[mode]);
        const perfB = played(b.perfs?.[mode]);
        if (!perfA && !perfB) return [];

        const diff = perfA && perfB ? perfA.rating - perfB.rating : null;
        return [{ mode, a: perfA, b: perfB, diff }];
    });
}

/** "ultraBullet" → "Ultra Bullet", "kingOfTheHill" → "King Of The Hill". */
export function formatMode(mode: string): string {
    const spaced = mode.replace(/([A-Z])/g, " $1");
    return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

/** "1850", "1850?" for a provisional rating, or "—" if there's no rating. */
export function formatRating(perf?: PerfStat): string {
    if (!perf) return "—";
    return perf.prov ? `${perf.rating}?` : `${perf.rating}`;
}

/** "+45", "-12", "0", or "—" when there's nothing to compare. */
export function formatDiff(diff: number | null): string {
    if (diff === null) return "—";
    return diff > 0 ? `+${diff}` : `${diff}`;
}
