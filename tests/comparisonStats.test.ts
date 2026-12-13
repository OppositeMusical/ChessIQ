import { describe, expect, it } from "vitest";
import { buildRatingRows, formatDiff, formatMode, formatRating } from "../src/utils/comparisonStats";
import type { PerfStat } from "../src/types/player";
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
