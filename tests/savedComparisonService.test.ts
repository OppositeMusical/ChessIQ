import { describe, expect, it } from "vitest";
import {
    getSavedComparisons,
    isComparisonSaved,
    removeSavedComparison,
    saveComparison,
} from "../src/services/savedComparisonService";

describe("savedComparisonService (US-45)", () => {
    it("saves comparisons newest first", () => {
        saveComparison("user-1", "Magnus", "Hikaru");
        saveComparison("user-1", "Alireza", "Fabiano");

        expect(getSavedComparisons("user-1").map((c) => `${c.playerA} vs ${c.playerB}`)).toEqual([
            "Alireza vs Fabiano",
            "Magnus vs Hikaru",
        ]);
    });

    it("keeps each user's comparisons separate", () => {
        saveComparison("user-1", "Magnus", "Hikaru");
        expect(getSavedComparisons("user-2")).toEqual([]);
        expect(localStorage.getItem("chessiq:comparisons:user-1")).toContain("Magnus");
    });

    it("treats A vs B and b vs a as the same comparison", () => {
        saveComparison("user-1", "Magnus", "Hikaru");
        saveComparison("user-1", "hikaru", "magnus");

        expect(getSavedComparisons("user-1")).toHaveLength(1);
        expect(isComparisonSaved("user-1", "HIKARU", "Magnus")).toBe(true);
    });

    it("removes a comparison", () => {
        saveComparison("user-1", "Magnus", "Hikaru");
        expect(removeSavedComparison("user-1", "hikaru", "magnus")).toEqual([]);
        expect(isComparisonSaved("user-1", "Magnus", "Hikaru")).toBe(false);
    });

    it("ignores corrupted storage", () => {
        localStorage.setItem("chessiq:comparisons:user-1", "{not json");
        expect(getSavedComparisons("user-1")).toEqual([]);

        localStorage.setItem("chessiq:comparisons:user-1", JSON.stringify([{ playerA: "A" }, "junk"]));
        expect(getSavedComparisons("user-1")).toEqual([]);
    });
});
