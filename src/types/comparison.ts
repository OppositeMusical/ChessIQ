/**
 * Types for player comparison (Epic 8): the shapes of the Lichess responses we use,
 * and the values our comparison utilities calculate from them.
 */
import type { PerfStat } from "./player";

/**
 * One rating series from GET /api/user/{username}/rating-history, e.g. "blitz".
 * Each point is [year, month, day, rating]. The month is 0-based: 0 = January.
 */

export interface RatingHistorySeries { name: string; points: [number, number, number, number][] }

/**
 * GET /api/crosstable/{user1}/{user2}: the head-to-head score.
 * `users` maps each LOWERCASE user id to their score (win = 1, draw = 0.5).
 */
export interface Crosstable { users: Record<string, number>; nbGames: number }

/** One player in an exported game. `user` is missing for anonymous players and the AI. */
export interface GamePlayer { user?: { id: string; name: string }; rating?: number }

/** One game from GET /api/games/user/{username} (one line of NDJSON). */
export interface LichessGame {
    id: string;
    rated: boolean;
    variant: "standard" | "chess960" | "crazyhouse" | "antichess" | "atomic" | "horde" | "kingOfTheHill" | "racingKings" | "threeCheck" | "fromPosition";
    speed: string;
    perf: string;
    status: string;              // e.g. "mate", "resign", "draw", "aborted"
    winner?: "white" | "black";  // Missing = draw (or the game didn't finish).
    players: { white: GamePlayer; black: GamePlayer };
    opening?: { eco: string; name: string; ply: number };
    moves: string;
}

/** One row of the ratings table (US-41). A missing side means that player hasn't played the mode. */
export interface RatingRow {
    mode: string;
    a?: PerfStat;
    b?: PerfStat;
    diff: number | null; // a.rating - b.rating, or null if either rating is missing.
}

/**
 * One date on the rating history chart (US-42). null = no rating on that date.
 * (A `type`, not an `interface`, so the chart library accepts it as a dataset row.)
 */

export type HistoryPoint = {
    date: Date;
    a: number | null;
    b: number | null;
};

/** The head-to-head result from each player's side (US-43). */
export interface HeadToHead {
    scoreA: number;
    scoreB: number;
    games: number;
}

/** A player's results and favourite openings in their recent games (US-44). */
export interface GameStats {
    sampleSize: number; // Finished games counted.
    wins: number;
    draws: number;
    losses: number;
    winRate: number | null; // 0-1, or null when there are no finished games.
    topOpenings: { name: string; games: number; share: number }[];
}

/** A comparison saved by a logged-in user (US-45). */
export interface SavedComparison {
    playerA: string;
    playerB: string;
    savedAt: string; // ISO date string
}


