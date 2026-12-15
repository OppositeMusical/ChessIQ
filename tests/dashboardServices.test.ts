/**
 * Tests for the Epic 9 storage services: favorites, bookmarks and rating goals.
 * tests/setup.ts clears localStorage and the Lichess client after each test.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { addFavorite, getFavorites, isFavorite, removeFavorite } from "../src/services/favoritesService";
import { MAX_BOOKMARKS, addBookmark, getBookmarks, isBookmarked, removeBookmark } from "../src/services/bookmarkService";
import { createGoal, getGoals, goalProgress, removeGoal, validateGoal } from "../src/services/goalService";
import type { RatingGoal } from "../src/types/dashboard";
import { makeUser, mockLichess } from "./lichessMock";

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("favoritesService (US-48, US-49, US-51)", () => {
    it("adds favorites newest first and ignores case for duplicates", () => {
        addFavorite("user-1", "Magnus");
        addFavorite("user-1", "Hikaru");
        addFavorite("user-1", "magnus"); // Same player: moves to the top, no duplicate.

        expect(getFavorites("user-1").map((f) => f.username)).toEqual(["magnus", "Hikaru"]);
        expect(isFavorite("user-1", "HIKARU")).toBe(true);
    });

    it("removes a favorite", () => {
        addFavorite("user-1", "Magnus");
        expect(removeFavorite("user-1", "MAGNUS")).toEqual([]);
        expect(isFavorite("user-1", "Magnus")).toBe(false);
    });

    it("keeps each user's favorites separate, under a per-user key", () => {
        addFavorite("user-1", "Magnus");
        expect(getFavorites("user-2")).toEqual([]);
        expect(localStorage.getItem("chessiq:favorites:user-1")).toContain("Magnus");
    });

    it("ignores corrupted storage", () => {
        localStorage.setItem("chessiq:favorites:user-1", "{not json");
        expect(getFavorites("user-1")).toEqual([]);

        localStorage.setItem("chessiq:favorites:user-1", JSON.stringify([{ username: 5 }, "junk", { username: "Ok", addedAt: "x" }]));
        expect(getFavorites("user-1").map((f) => f.username)).toEqual(["Ok"]);
    });
});

describe("bookmarkService (US-50, US-51)", () => {
    const game = { gameId: "abcd1234", white: "Magnus", black: "Hikaru", result: "1-0", perf: "blitz" };

    it("bookmarks a game once and removes it", () => {
        addBookmark("user-1", game);
        addBookmark("user-1", game);
        expect(getBookmarks("user-1")).toHaveLength(1);
        expect(getBookmarks("user-1")[0]).toMatchObject(game);
        expect(isBookmarked("user-1", "abcd1234")).toBe(true);

        removeBookmark("user-1", "abcd1234");
        expect(isBookmarked("user-1", "abcd1234")).toBe(false);
    });

    it("drops the oldest bookmarks past the cap", () => {
        for (let i = 0; i <= MAX_BOOKMARKS; i++) {
            addBookmark("user-1", { ...game, gameId: `game${i}` });
        }
        const list = getBookmarks("user-1");
        expect(list).toHaveLength(MAX_BOOKMARKS);
        expect(list[0].gameId).toBe(`game${MAX_BOOKMARKS}`); // Newest kept.
        expect(isBookmarked("user-1", "game0")).toBe(false); // Oldest dropped.
    });
});

describe("goalService (US-52)", () => {
    const goal = (overrides: Partial<RatingGoal> = {}): RatingGoal => ({
        lichessUsername: "Magnus",
        mode: "blitz",
        targetRating: 2000,
        startRating: 1500,
        createdAt: "2026-12-14T00:00:00.000Z",
        ...overrides,
    });

    it("validates the username and target", () => {
        expect(validateGoal("", "")).toEqual({
            username: "Please enter a Lichess username.",
            target: "Enter a target rating.",
        });
        expect(validateGoal("Magnus", "12.5").target).toMatch(/whole number/);
        expect(validateGoal("Magnus", "9000").target).toMatch(/whole number/);
        expect(validateGoal("Magnus", "2000")).toEqual({});
    });

    it("works out progress from the starting rating to the target", () => {
        expect(goalProgress(goal(), 1750)).toEqual({ percent: 50, remaining: 250, reached: false });
        expect(goalProgress(goal(), 2050)).toEqual({ percent: 100, remaining: 0, reached: true });
        // Below the starting rating: the bar can't go negative.
        expect(goalProgress(goal(), 1400).percent).toBe(0);
        // No rating in this mode.
        expect(goalProgress(goal(), null)).toEqual({ percent: 0, remaining: 2000, reached: false });
        // No starting rating: 0% until the target is reached.
        expect(goalProgress(goal({ startRating: null }), 1900).percent).toBe(0);
    });

    it("creates a goal with Lichess's spelling and the starting rating", async () => {
        mockLichess({
            "/api/user/magnus": makeUser("Magnus", { perfs: { blitz: { games: 10, rating: 1600, rd: 50, prog: 0 } } }),
        });
        const goals = await createGoal("user-1", "magnus", "blitz", 2000);

        expect(goals).toHaveLength(1);
        expect(goals[0]).toMatchObject({ lichessUsername: "Magnus", mode: "blitz", targetRating: 2000, startRating: 1600 });
        expect(getGoals("user-1")).toEqual(goals); // Saved, not just returned.
    });

    it("replaces the goal for the same player and mode", async () => {
        mockLichess({ "/api/user/magnus": makeUser("Magnus") });
        await createGoal("user-1", "Magnus", "blitz", 2000);
        await createGoal("user-1", "Magnus", "blitz", 2200);
        await createGoal("user-1", "Magnus", "rapid", 1800);

        expect(getGoals("user-1").map((g) => `${g.mode} ${g.targetRating}`)).toEqual(["rapid 1800", "blitz 2200"]);
        expect(removeGoal("user-1", "magnus", "blitz").map((g) => g.mode)).toEqual(["rapid"]);
    });

    it("saves nothing when the player doesn't exist", async () => {
        mockLichess({});
        await expect(createGoal("user-1", "nobody", "blitz", 2000)).rejects.toThrow(/was not found/);
        expect(getGoals("user-1")).toEqual([]);
    });
});
