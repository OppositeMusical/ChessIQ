import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchComparisonProfile, validateComparison } from "../src/services/comparisonService";
import { makeUser, mockLichess } from "./lichessMock";

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("validateComparison", () => {
    it("accepts two different valid usernames", () => {
        expect(validateComparison("magnus", "hikaru")).toEqual({});
    });

    it("reports an error for each invalid username", () => {
        expect(validateComparison("", "bad name")).toEqual({
            playerA: "Please enter a Lichess username.",
            playerB: "Username can only contain letters, numbers, underscores, and hyphens.",
        });
    });

    it("rejects the same player twice, ignoring case and spaces", () => {
        expect(validateComparison("Magnus", "  magnus ")).toEqual({
            playerB: "Choose a different player to compare with.",
        });
    });
});

describe("fetchComparisonProfile", () => {
    it("returns the player's profile", async () => {
        mockLichess({ "/api/user/magnus": makeUser("Magnus") });
        expect((await fetchComparisonProfile("magnus")).username).toBe("Magnus");
    });

    it("names the player that wasn't found", async () => {
        mockLichess({});
        await expect(fetchComparisonProfile("nobody")).rejects.toThrow('Player "nobody" was not found on Lichess.');
    });
});
