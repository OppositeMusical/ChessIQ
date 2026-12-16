import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { PlayerStatsCard } from "../src/components/players/PlayerStatsCard";
import type { PlayerPerformance } from "../src/types/player";

const { fetchPlayerPerformanceMock, getPerformanceModeMock } = vi.hoisted(() => ({
    fetchPlayerPerformanceMock: vi.fn(),
    getPerformanceModeMock: vi.fn(),
}));

vi.mock("../src/services/playerService", () => ({
    fetchPlayerPerformance: fetchPlayerPerformanceMock,
}));

vi.mock("../src/utils/playerStatsUtils", () => ({
    getPerformanceMode: getPerformanceModeMock,
}));

vi.mock("../src/components/charts/GameResultPieChart", () => ({
    GameResultPieChart: () => <div data-testid="pie-chart" />,
}));

function makePerformance(): PlayerPerformance {
    return {
        stat: {
            count: { all: 10, rated: 10, win: 5, loss: 3, draw: 2, tour: 0, berserk: 0, opAvg: 1500, seconds: 0, disconnects: 0 },
            resultStreak: {
                win: { cur: { v: 2 }, max: { v: 4 } },
                loss: { cur: { v: 0 }, max: { v: 3 } },
            },
        },
    } as PlayerPerformance;
}

describe("PlayerStatsCard", () => {
    it("shows an info message for unsupported modes", () => {
        getPerformanceModeMock.mockReturnValue(undefined);
        render(<PlayerStatsCard username="Magnus" selectedMode="storm" />);
        expect(screen.getByText("Game statistics are unavailable for this mode.")).toBeTruthy();
        expect(fetchPlayerPerformanceMock).not.toHaveBeenCalled();
    });

    it("renders performance stats for a supported mode", async () => {
        getPerformanceModeMock.mockReturnValue("blitz");
        fetchPlayerPerformanceMock.mockResolvedValueOnce(makePerformance());

        render(<PlayerStatsCard username="Magnus" selectedMode="Blitz" />);

        expect(await screen.findByText("Blitz Performance")).toBeTruthy();
        expect(screen.getByText(/All time/).textContent).toContain("10 games");
        expect(screen.getByText("Wins")).toBeTruthy();
        expect(screen.getByText("Losses")).toBeTruthy();
        expect(screen.getByText("Draws")).toBeTruthy();
        expect(screen.getByText("Longest Win Streak")).toBeTruthy();
        expect(screen.getByText("Current Streak")).toBeTruthy();
        expect(screen.getByText("2 W")).toBeTruthy();
        expect(screen.getByTestId("pie-chart")).toBeTruthy();
    });

    it("shows an error when the request fails", async () => {
        getPerformanceModeMock.mockReturnValue("blitz");
        fetchPlayerPerformanceMock.mockRejectedValueOnce(new Error("Boom"));

        render(<PlayerStatsCard username="Magnus" selectedMode="Blitz" />);
        expect(await screen.findByText("Boom")).toBeTruthy();
    });

    it("shows an empty message when stats are missing", async () => {
        getPerformanceModeMock.mockReturnValue("blitz");
        fetchPlayerPerformanceMock.mockResolvedValueOnce({ stat: null } as unknown as PlayerPerformance);

        render(<PlayerStatsCard username="Magnus" selectedMode="Blitz" />);
        expect(await screen.findByText("No performance statistics available.")).toBeTruthy();
    });
});
