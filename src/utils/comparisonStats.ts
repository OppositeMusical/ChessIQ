/**
 * comparisonStats: pure functions that turn Lichess data into comparison numbers.
 *
 * "Pure" means no React and no network: the same input always gives the same
 * output, which makes them easy to unit-test (tests/comparisonStats.test.ts).
 */
import { CORE_GAMES } from "../constants/playerModes";
import type { LichessUserResponse, PerfStat } from "../types/player";
import type {
    Crosstable,
    GameStats,
    HeadToHead,
    HistoryPoint,
    LichessGame,
    RatingHistorySeries,
    RatingRow,
} from "../types/comparison";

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

/** The names of the rating series (e.g. "blitz") that BOTH players have points in (US-42). */
export function sharedSeriesNames(a: RatingHistorySeries[], b: RatingHistorySeries[]): string[] {
    const namesB = new Set(b.filter((series) => series.points.length > 0).map((series) => series.name));
    return a
        .filter((series) => series.points.length > 0 && namesB.has(series.name))
        .map((series) => series.name);
}

/**
 * Puts both players' ratings for one mode on a single timeline (US-42).
 *
 * The two series are matched by DATE, not by position in the array: each player only
 * has points on days they played, so the 5th point of one player is usually a
 * different day from the 5th point of the other. On a date where only one player has
 * a rating, the other player's value is null.
 */
export function mergeRatingHistories(
    a: RatingHistorySeries[],
    b: RatingHistorySeries[],
    seriesName: string,
): HistoryPoint[] {
    // Key = the date as milliseconds since 1970, so each day appears once.
    const byDate = new Map<number, HistoryPoint>();

    function add(series: RatingHistorySeries[], side: "a" | "b") {
        const points = series.find((s) => s.name === seriesName)?.points ?? [];
        for (const [year, month, day, rating] of points) {
            // Lichess months are 0-based (0 = January), exactly what Date.UTC expects,
            // so don't add 1. UTC stops time zones from moving a point to another day.
            const time = Date.UTC(year, month, day);
            const point = byDate.get(time) ?? { date: new Date(time), a: null, b: null };
            point[side] = rating;
            byDate.set(time, point);
        }
    }
    add(a, "a");
    add(b, "b");

    return [...byDate.values()].sort((x, y) => x.date.getTime() - y.date.getTime());
}

/** Each player's most recent rating in the merged history, or null if they have none. */
export function latestRatings(points: HistoryPoint[]): { a: number | null; b: number | null } {
    const lastA = points.findLast((point) => point.a !== null);
    const lastB = points.findLast((point) => point.b !== null);
    return { a: lastA?.a ?? null, b: lastB?.b ?? null };
}

/**
 * Reads each player's score out of the crosstable (US-43). Lichess keys `users` by
 * LOWERCASE user id, so "Magnus" is looked up as "magnus".
 */
export function toHeadToHead(crosstable: Crosstable, idA: string, idB: string): HeadToHead {
    return {
        scoreA: crosstable.users[idA.toLowerCase()] ?? 0,
        scoreB: crosstable.users[idB.toLowerCase()] ?? 0,
        games: crosstable.nbGames,
    };
}

/** Scores count a draw as ½, so 12.5 is shown as "12½" and 0.5 as "½". */
export function formatScore(score: number): string {
    const whole = Math.floor(score);
    const hasHalf = score - whole >= 0.5;
    if (!hasHalf) return `${whole}`;
    return whole === 0 ? "½" : `${whole}½`;
}

// Statuses of games that never properly finished. They don't count as a win, draw
// or loss, so they're left out of win rates.
export const UNFINISHED_STATUSES = new Set(["created", "started", "aborted", "noStart", "unknownFinish"]);

/**
 * Groups an opening's variations into their family:
 * "Sicilian Defense: Najdorf Variation" → "Sicilian Defense".
 */
export function openingFamily(name: string): string {
    return name.split(":")[0].trim();
}

/** Which color this player had, or null if they weren't in the game. `userId` can be in any case. */
export function playerColor(game: LichessGame, userId: string): "white" | "black" | null {
    const id = userId.toLowerCase();
    if (game.players.white.user?.id === id) return "white";
    if (game.players.black.user?.id === id) return "black";
    return null;
}

/**
 * A player's results and most-played openings in a list of their games (US-44).
 * Everything is counted from `userId`'s side of the board.
 */
export function summarizeGames(games: LichessGame[], userId: string): GameStats {
    let wins = 0;
    let draws = 0;
    let losses = 0;
    const openingCounts = new Map<string, number>();

    for (const game of games) {
        if (UNFINISHED_STATUSES.has(game.status)) continue;

        // Skip games the player wasn't in (shouldn't happen).
        const color = playerColor(game, userId);
        if (!color) continue;

        if (!game.winner) draws++;
        else if (game.winner === color) wins++;
        else losses++;

        if (game.opening) {
            const family = openingFamily(game.opening.name);
            openingCounts.set(family, (openingCounts.get(family) ?? 0) + 1);
        }
    }

    const sampleSize = wins + draws + losses;
    const topOpenings = [...openingCounts.entries()]
        // Most-played first; ties in alphabetical order so the result is stable.
        .sort(([nameA, countA], [nameB, countB]) => countB - countA || nameA.localeCompare(nameB))
        .slice(0, 5)
        .map(([name, count]) => ({ name, games: count, share: count / sampleSize }));

    return {
        sampleSize,
        wins,
        draws,
        losses,
        winRate: sampleSize === 0 ? null : wins / sampleSize,
        topOpenings,
    };
}

/** 0.5234 → "52%". */
export function formatPercent(fraction: number): string {
    return `${Math.round(fraction * 100)}%`;
}
