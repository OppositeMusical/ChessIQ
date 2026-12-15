/**
 * goalService: personal rating goals (US-52).
 *
 * A goal is "get <Lichess player>'s <mode> rating to <target>". It's stored per app
 * user under `chessiq:goals:<userId>` (see userCollectionStore). Only the TARGET and
 * the STARTING rating are saved. The current rating is always fetched fresh from
 * Lichess, so progress can't go stale in storage.
 *
 * Requests go through apiClient (via fetchComparisonProfile), so they're queued,
 * rate-limit aware and cached for the session like the rest of the app.
 */
import type { GoalMode, GoalProgress, RatingGoal } from "../types/dashboard";
import { GOAL_MODES } from "../types/dashboard";
import { fetchComparisonProfile } from "./comparisonService";
import { validateUsername } from "./playerService";
import { createUserCollection } from "./userCollectionStore";

// Lichess ratings sit roughly between 400 and 3500, so targets outside that are typos.
export const MIN_GOAL_RATING = 400;
export const MAX_GOAL_RATING = 3500;

/** One goal per player + mode, e.g. "drnykterstein|blitz" (the store lowercases it). */
export const goalId = (lichessUsername: string, mode: GoalMode) => `${lichessUsername}|${mode}`;

const goals = createUserCollection<RatingGoal>({
    name: "goals",
    idOf: (goal) => goalId(goal.lichessUsername, goal.mode),
    isValid: (value): value is RatingGoal => {
        const goal = value as RatingGoal;
        return (
            typeof goal === "object" &&
            goal !== null &&
            typeof goal.lichessUsername === "string" &&
            // `includes` needs a plain string[] here, because the stored mode could be anything.
            (GOAL_MODES as readonly string[]).includes(goal.mode) &&
            typeof goal.targetRating === "number" &&
            (goal.startRating === null || typeof goal.startRating === "number") &&
            typeof goal.createdAt === "string"
        );
    },
});

export function getGoals(userId: string): RatingGoal[] {
    return goals.getAll(userId);
}

export function removeGoal(userId: string, lichessUsername: string, mode: GoalMode): RatingGoal[] {
    return goals.remove(userId, goalId(lichessUsername, mode));
}

/** Validation messages for the goal form, per field. {} = valid. */
export interface GoalErrors {
    username?: string;
    target?: string;
}

/**
 * Checks the goal form. The target arrives as text from the input, so it's parsed here.
 * Same "errors per field" pattern as authService.validCredentials.
 */
export function validateGoal(username: string, target: string): GoalErrors {
    const errors: GoalErrors = {};
    // Reuse the Lichess username rules from Player Intelligence.
    const usernameError = validateUsername(username);
    if (usernameError) errors.username = usernameError;

    const value = Number(target);
    if (target.trim() === "") {
        errors.target = "Enter a target rating.";
    } else if (!Number.isInteger(value) || value < MIN_GOAL_RATING || value > MAX_GOAL_RATING) {
        errors.target = `Enter a whole number from ${MIN_GOAL_RATING} to ${MAX_GOAL_RATING}.`;
    }
    return errors;
}

/**
 * The player's current rating in this mode, or null if they've never played it.
 * Throws a readable error if the player doesn't exist or Lichess is rate-limiting us.
 */
export async function fetchCurrentRating(lichessUsername: string, mode: GoalMode): Promise<number | null> {
    const profile = await fetchComparisonProfile(lichessUsername);
    // `?.` stops at the first missing part, e.g. a player with no `perfs.classical`.
    return profile.perfs?.[mode]?.rating ?? null;
}

/**
 * Creates (or replaces) a goal. It's async because it asks Lichess for the player's
 * rating right now. That does two jobs:
 *   1. It checks that the player exists before we save anything.
 *   2. It records the starting rating, so the progress bar has a start point.
 * Returns the new list of goals.
 */
export async function createGoal(
    userId: string,
    lichessUsername: string,
    mode: GoalMode,
    targetRating: number,
): Promise<RatingGoal[]> {
    const profile = await fetchComparisonProfile(lichessUsername.trim());
    return goals.add(userId, {
        // Use Lichess's spelling ("DrNykterstein"), not whatever case the user typed.
        lichessUsername: profile.username,
        mode,
        targetRating,
        startRating: profile.perfs?.[mode]?.rating ?? null,
        createdAt: new Date().toISOString(),
    });
}

/**
 * Works out how far along a goal is. A pure function (no storage, no network), so
 * it's easy to test and the component just displays what it returns.
 *
 *   start 1500, target 2000, current 1750  →  50%, 250 to go
 */
export function goalProgress(goal: RatingGoal, currentRating: number | null): GoalProgress {
    // No rating in this mode yet: nothing to measure.
    if (currentRating === null) {
        return { percent: 0, remaining: goal.targetRating, reached: false };
    }
    const remaining = Math.max(0, goal.targetRating - currentRating);
    if (remaining === 0) {
        return { percent: 100, remaining: 0, reached: true };
    }
    // The bar runs from the starting rating to the target. If there was no start
    // rating, or the player has since dropped below it, the bar starts at 0%.
    const start = goal.startRating;
    if (start === null || start >= goal.targetRating) {
        return { percent: 0, remaining, reached: false };
    }
    const percent = ((currentRating - start) / (goal.targetRating - start)) * 100;
    // Clamp to 0–100: a rating BELOW the start would give a negative percentage.
    return { percent: Math.min(100, Math.max(0, Math.round(percent))), remaining, reached: false };
}
