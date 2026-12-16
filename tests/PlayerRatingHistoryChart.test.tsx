import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { RatingHistory } from "../src/types/player";

const { lineChartMock } = vi.hoisted(() => ({
    lineChartMock: vi.fn(() => <div data-testid="line-chart" />) as any,
}));

vi.mock("@mui/x-charts/LineChart", () => ({
    LineChart: lineChartMock,
}));

import { PlayerRatingHistoryChart } from "../src/components/charts/PlayerRatingHistoryChart";

describe("PlayerRatingHistoryChart", () => {
    it("shows an empty state when there are no points", () => {
        render(<PlayerRatingHistoryChart history={{ gameMode: "Blitz", points: [] }} />);
        expect(screen.getByText("No rating history avaliable.")).toBeTruthy();
        expect(lineChartMock).not.toHaveBeenCalled();
    });

    it("renders the summary and chart for rating history", () => {
        const history: RatingHistory = {
            gameMode: "blitz",
            points: [
                { date: new Date(Date.UTC(2025, 0, 1)), rating: 1500 },
                { date: new Date(Date.UTC(2026, 0, 1)), rating: 1600 },
            ],
        };

        render(<PlayerRatingHistoryChart history={history} />);

        expect(screen.getByText("BLITZ Rating History")).toBeTruthy();
        expect(screen.getByText("Highest Rating: 1600")).toBeTruthy();
        expect(screen.getByText("Current Rating: 1600")).toBeTruthy();
        expect(screen.getByText("Lowest Rating: 1500")).toBeTruthy();
        expect(screen.getByTestId("line-chart")).toBeTruthy();

        const props = (lineChartMock as any).mock.calls[0][0] as { series: Array<{ data: number[]; label: string }> };
        expect(props.series[0].data).toEqual([1500, 1600]);
        expect(props.series[0].label).toBe("BLITZ");
    });
});
