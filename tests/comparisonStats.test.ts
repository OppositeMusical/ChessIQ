import { describe, expect, it } from "vitest";
import {
    buildRatingRows,
    formatDiff,
    formatScore,
    formatMode,
    formatPercent,
    formatRating,
    latestRatings,
    mergeRatingHistories,
    sharedSeriesNames,
    summarizeGames,
    toHeadToHead,
} from "../src/utils/comparisonStats";
import type { PerfStat } from "../src/types/player";
import type { LichessGame } from "../src/types/comparison";
import { makeUser } from "./lichessMock";

const perf = (rating: number, games = 10, prov = false): PerfStat => ({ rating, games, rd: 50, prog: 0, prov });

describe("buildRatingRows (US-41)", () => {
    it("compares modes both players have played", () => {
        const a = makeUser("A", { perfs: { blitz: perf(2000) } });
        const b = makeUser("B", { perfs: { blitz: perf(1900) } });

        expect(buildRatingRows(a, b)).toEqual([
            { mode: "blitz", a: perf(2000), b: perf(1900), diff: 100 },
        ]);
    });

    it("keeps a mode only one player has played, with no difference", () => {
        const a = makeUser("A", { perfs: { bullet: perf(2100) } });
        const b = makeUser("B");

        expect(buildRatingRows(a, b)).toEqual([{ mode: "bullet", a: perf(2100), b: undefined, diff: null }]);
    });

    it("leaves out modes with zero games for both players", () => {
        const a = makeUser("A", { perfs: { rapid: perf(1500, 0) } });
        const b = makeUser("B", { perfs: { rapid: perf(1500, 0) } });
        expect(buildRatingRows(a, b)).toEqual([]);
    });

    it("gives a negative difference when the second player is higher", () => {
        const a = makeUser("A", { perfs: { classical: perf(1800) } });
        const b = makeUser("B", { perfs: { classical: perf(1850) } });
        expect(buildRatingRows(a, b)[0].diff).toBe(-50);
    });

    it("lists modes in the same order as the profile page", () => {
        const perfs = { rapid: perf(1), bullet: perf(1), blitz: perf(1) };
        const rows = buildRatingRows(makeUser("A", { perfs }), makeUser("B", { perfs }));
        expect(rows.map((row) => row.mode)).toEqual(["bullet", "blitz", "rapid"]);
    });
});

describe("rating formatters", () => {
    it.each([
        ["blitz", "Blitz"],
        ["ultraBullet", "Ultra Bullet"],
        ["kingOfTheHill", "King Of The Hill"],
        ["chess960", "Chess960"],
    ])("formatMode(%j) is %j", (mode, label) => {
        expect(formatMode(mode)).toBe(label);
    });

    it("marks provisional ratings and missing ones", () => {
        expect(formatRating(perf(1850))).toBe("1850");
        expect(formatRating(perf(1850, 3, true))).toBe("1850?");
        expect(formatRating(undefined)).toBe("—");
    });

    it("signs the difference", () => {
        expect(formatDiff(45)).toBe("+45");
        expect(formatDiff(-12)).toBe("-12");
        expect(formatDiff(0)).toBe("0");
        expect(formatDiff(null)).toBe("—");
    });
});

describe("sharedSeriesNames (US-42)", () => {
    it("lists only modes both players have points in", () => {
        const a = [
            { name: "bullet", points: [[2024, 0, 1, 1500]] as [number, number, number, number][] },
            { name: "blitz", points: [[2024, 0, 1, 1500]] as [number, number, number, number][] },
        ];
        const b = [
            { name: "blitz", points: [[2024, 0, 1, 1600]] as [number, number, number, number][] },
            { name: "bullet", points: [] },
        ];
        expect(sharedSeriesNames(a, b)).toEqual(["blitz"]);
    });
});

describe("mergeRatingHistories (US-42)", () => {
    const a = [{ name: "blitz", points: [[2024, 0, 15, 1500], [2024, 1, 1, 1520]] as [number, number, number, number][] }];
    const b = [{ name: "blitz", points: [[2024, 0, 20, 1600], [2024, 1, 1, 1610]] as [number, number, number, number][] }];

    it("treats Lichess months as 0-based (0 = January)", () => {
        const [first] = mergeRatingHistories(a, b, "blitz");
        expect(first.date.toISOString()).toBe("2024-01-15T00:00:00.000Z");
    });

    it("matches points by date and sorts them", () => {
        expect(mergeRatingHistories(a, b, "blitz").map((p) => [p.date.toISOString().slice(0, 10), p.a, p.b])).toEqual([
            ["2024-01-15", 1500, null],
            ["2024-01-20", null, 1600],
            ["2024-02-01", 1520, 1610], // Same day for both: one point.
        ]);
    });

    it("returns nothing for a mode neither player has", () => {
        expect(mergeRatingHistories(a, b, "bullet")).toEqual([]);
    });

    it("finds each player's latest rating", () => {
        const points = mergeRatingHistories(a, [{ name: "blitz", points: [[2023, 5, 1, 1400]] }], "blitz");
        expect(latestRatings(points)).toEqual({ a: 1520, b: 1400 });
        expect(latestRatings([])).toEqual({ a: null, b: null });
    });
});

describe("head-to-head (US-43)", () => {
    it("reads scores by lowercase id", () => {
        const crosstable = { users: { magnus: 12.5, hikaru: 7.5 }, nbGames: 20 };
        expect(toHeadToHead(crosstable, "Magnus", "HIKARU")).toEqual({ scoreA: 12.5, scoreB: 7.5, games: 20 });
    });

    it("treats a missing player as 0 points", () => {
        expect(toHeadToHead({ users: {}, nbGames: 0 }, "a", "b")).toEqual({ scoreA: 0, scoreB: 0, games: 0 });
    });

    it.each([
        [0, "0"],
        [0.5, "½"],
        [3, "3"],
        [12.5, "12½"],
    ])("formatScore(%j) is %j", (score, text) => {
        expect(formatScore(score)).toBe(text);
    });
});

describe("summarizeGames (US-44)", () => {
    // Builds a game between "me" and "them". `opening` is the full Lichess opening name.
    function game(color: "white" | "black", winner: "white" | "black" | undefined, status = "mate", opening?: string): LichessGame {
        const me = { user: { id: "me", name: "Me" } };
        const them = { user: { id: "them", name: "Them" } };
        return {
            id: Math.random().toString(),
            rated: true,
            speed: "blitz",
            perf: "blitz",
            status,
            winner,
            players: color === "white" ? { white: me, black: them } : { white: them, black: me },
            opening: opening ? { eco: "B90", name: opening, ply: 10 } : undefined,
        };
    }

    it("counts results from the player's side as white and black", () => {
        const stats = summarizeGames(
            [game("white", "white"), game("black", "black"), game("white", "black"), game("black", undefined, "draw")],
            "Me",
        );
        expect(stats).toMatchObject({ sampleSize: 4, wins: 2, losses: 1, draws: 1, winRate: 0.5 });
    });

    it("leaves unfinished games out of the win rate", () => {
        const stats = summarizeGames([game("white", "white"), game("white", undefined, "aborted"), game("white", undefined, "started")], "me");
        expect(stats).toMatchObject({ sampleSize: 1, wins: 1, draws: 0, winRate: 1 });
    });

    it("has no win rate when there are no finished games", () => {
        expect(summarizeGames([], "me")).toEqual({ sampleSize: 0, wins: 0, draws: 0, losses: 0, winRate: null, topOpenings: [] });
    });

    it("groups openings by family and ranks the top 5", () => {
        const games = [
            game("white", "white", "mate", "Sicilian Defense: Najdorf Variation"),
            game("white", "white", "mate", "Sicilian Defense: Dragon Variation"),
            game("white", "white", "mate", "French Defense"),
            game("white", "white", "mate"), // No opening data: not counted as an opening.
        ];
        expect(summarizeGames(games, "me").topOpenings).toEqual([
            { name: "Sicilian Defense", games: 2, share: 0.5 },
            { name: "French Defense", games: 1, share: 0.25 },
        ]);
    });

    it("keeps only 5 openings", () => {
        const names = ["A", "B", "C", "D", "E", "F"];
        const stats = summarizeGames(names.map((name) => game("white", "white", "mate", name)), "me");
        expect(stats.topOpenings.map((o) => o.name)).toEqual(["A", "B", "C", "D", "E"]);
    });

    it("formats percentages", () => {
        expect(formatPercent(0.5234)).toBe("52%");
        expect(formatPercent(1)).toBe("100%");
    });
});
