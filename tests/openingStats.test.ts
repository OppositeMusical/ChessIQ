/**
 * Tests for the opening and playing-style calculations (Epic 6).
 * Each game below is seen from Magnus's side; makeGame() gives him White by default.
 */
import { describe, expect, it } from "vitest";
import {
    analyseGames,
    buildOpeningRows,
    countSquares,
    resultsAs,
    summarizeStyle,
    topSquares,
    winRate,
} from "../src/utils/openingStats";
import type { LichessGame } from "../src/types/comparison";
import { makeGame } from "./gameMock";

const asBlack: LichessGame["players"] = {
    white: { user: { id: "hikaru", name: "Hikaru" } },
    black: { user: { id: "magnus", name: "Magnus" } },
};
const opening = (name: string) => ({ eco: "A00", name, ply: 4 });
const analyse = (...games: Partial<LichessGame>[]) => analyseGames(games.map(makeGame), "Magnus");

describe("analyseGames", () => {
    it("reads results from the player's side", () => {
        const { games } = analyse({ winner: "white" }, { winner: "white", players: asBlack }, { winner: undefined, status: "draw" });
        expect(games.map((g) => [g.color, g.outcome])).toEqual([["white", "win"], ["black", "loss"], ["white", "draw"]]);
    });

    it("leaves out aborted games, variants and custom positions", () => {
        const sample = analyse({}, { status: "aborted" }, { variant: "atomic" }, { variant: "fromPosition" });
        expect(sample.games).toHaveLength(1);
        expect(sample.skipped).toBe(3);
    });

    it("keeps a game whose moves can't be read, without its moves", () => {
        const sample = analyse({ moves: "e4 Qh1" }, { moves: "" }, {});
        expect(sample.games).toHaveLength(3);
        expect(sample.unreadable).toBe(2);
        expect(buildOpeningRows(sample.games)[0].total.games).toBe(3);
        expect(countSquares(sample.games).games).toBe(1);
    });
});

describe("buildOpeningRows (US-29, US-30, US-31)", () => {
    const { games } = analyse(
        { opening: opening("Sicilian Defense: Najdorf Variation"), winner: "white" },
        { opening: opening("Sicilian Defense"), winner: "black" },
        { opening: opening("Sicilian Defense: Dragon"), winner: "black", players: asBlack },
        { opening: opening("Italian Game"), winner: undefined, status: "draw" },
        { opening: undefined },
    );
    const rows = buildOpeningRows(games);

    it("groups variations and puts the most used opening first", () => {
        expect(rows.map((r) => [r.name, r.total.games])).toEqual([["Sicilian Defense", 3], ["Italian Game", 1]]);
        // 3 of the 4 games that have an opening name.
        expect(rows[0].share).toBe(0.75);
    });

    it("splits results by color", () => {
        expect(rows[0].total).toEqual({ games: 3, wins: 2, draws: 0, losses: 1 });
        expect(rows[0].white).toEqual({ games: 2, wins: 1, draws: 0, losses: 1 });
        expect(rows[0].black).toEqual({ games: 1, wins: 1, draws: 0, losses: 0 });
    });

    it("separates a 0% win rate from no games", () => {
        expect(winRate(rows[1].white)).toBe(0); // One draw.
        expect(winRate(rows[1].black)).toBeNull();
    });

    it("totals every game with a color, even without an opening name", () => {
        expect(resultsAs(games, "white")).toEqual({ games: 4, wins: 2, draws: 1, losses: 1 });
        expect(resultsAs(games, "black").games).toBe(1);
    });
});

describe("countSquares (US-32)", () => {
    it("counts only the player's own moves", () => {
        const moves = "e4 e5 Nf3 Nc6 Nxe5";
        const white = countSquares(analyse({ moves }).games);
        expect(white.counts).toEqual({ E4: 1, F3: 1, E5: 1 });
        const black = countSquares(analyse({ moves, players: asBlack }).games);
        expect(black.counts).toEqual({ E5: 1, C6: 1 });
    });

    it("adds games together and finds the busiest squares", () => {
        const squares = countSquares(analyse({ moves: "e4 e5 Nf3" }, { moves: "d4 d5 Nf3" }).games);
        expect(squares).toMatchObject({ max: 2, total: 4, games: 2 });
        expect(topSquares(squares, 2)).toEqual([{ square: "F3", count: 2 }, { square: "D4", count: 1 }]);
    });

    it("counts castling once, on the king's square", () => {
        const { counts } = countSquares(analyse({ moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 O-O" }).games);
        expect(counts.G1).toBe(1);
        expect(counts.F1).toBeUndefined();
    });
});

describe("summarizeStyle (US-33)", () => {
    it("measures captures, castling and length", () => {
        const { games } = analyse(
            { moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 O-O" }, // 4 moves, castles on move 4.
            { moves: "e4 d5 exd5 Qxd5" },           // 2 moves, Magnus captures once.
        );
        expect(summarizeStyle(games)).toEqual({
            games: 2,
            capturesPerGame: 0.5,
            captureShare: 1 / 6,
            castledKingside: 1,
            castledQueenside: 0,
            neverCastled: 1,
            averageCastlingMove: 4,
            averageLength: 3,
            shortest: 2,
            longest: 4,
        });
    });

    it("recognises queenside castling as Black", () => {
        const { games } = analyse({ players: asBlack, moves: "a3 d5 b3 Nc6 c3 Bf5 d3 Qd7 e3 O-O-O" });
        expect(summarizeStyle(games)).toMatchObject({ castledQueenside: 1, averageCastlingMove: 5, capturesPerGame: 0 });
    });

    it("returns null when no moves can be read", () => {
        expect(summarizeStyle(analyse({ moves: "" }).games)).toBeNull();
        expect(summarizeStyle([])).toBeNull();
    });
});
