/**
 * Types for the personalized dashboard (Epic 9).
 *
 * Everything here is saved in localStorage PER APP USER (keyed by Session.userId),
 * so two demo accounts in the same browser each have their own favorites,
 * bookmarks and goals. Dates are ISO strings because localStorage stores JSON,
 * and JSON has no Date type.
 */

/** A Lichess player the user has starred (US-48, US-49). */
export interface FavoritePlayer {
    username: string; // As Lichess spells it (e.g. "DrNykterstein"); compared case-insensitively.
    addedAt: string;  // ISO date string.
}

/**
 * A Lichess game the user has bookmarked to study later (US-50).
 *
 * We store a small summary (who played, the result) as well as the id, so the
 * dashboard can list bookmarks WITHOUT downloading every game from Lichess again.
 */
export interface GameBookmark {
    gameId: string;   // The 8-character Lichess game id, e.g. "q7ZvsdUF".
    white: string;    // White's username, or "Anonymous" / "AI".
    black: string;
    result?: string;  // e.g. "1-0", "0-1", "½-½". Missing if unknown.
    perf?: string;    // e.g. "blitz". Missing if unknown.
    savedAt: string;  // ISO date string.
}

/** The game modes a rating goal can be set for (US-52). Keys of Lichess's `perfs`. */
export const GOAL_MODES = ["bullet", "blitz", "rapid", "classical"] as const;

/** One of GOAL_MODES. `(typeof GOAL_MODES)[number]` = "bullet" | "blitz" | "rapid" | "classical". */
export type GoalMode = (typeof GOAL_MODES)[number];

/**
 * A personal rating goal (US-52), e.g. "get DrNykterstein's blitz rating to 2000".
 *
 * App accounts are separate from Lichess accounts, so each goal names the Lichess
 * player whose rating it tracks. There is at most one goal per player + mode:
 * setting a new target replaces the old one.
 */
export interface RatingGoal {
    lichessUsername: string;
    mode: GoalMode;
    targetRating: number;
    // The rating when the goal was set, so progress can be shown as a bar from
    // "where you started" to "where you want to be". null = the player had no
    // rating in this mode yet.
    startRating: number | null;
    createdAt: string; // ISO date string.
}

/** How far along a goal is, worked out from the player's current rating. */
export interface GoalProgress {
    percent: number;    // 0–100, for a progress bar.
    remaining: number;  // Points still needed (0 once reached).
    reached: boolean;
}
