import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { RatingHistoryPanel } from "../src/components/charts/RatingHistoryPanel";
import type { RatingHistory } from "../src/types/player";

vi.mock("../src/components/charts/PlayerRatingHistoryChart", () => ({
    PlayerRatingHistoryChart: ({ history }: { history: RatingHistory }) => (
        <div data-testid="rating-chart">{history.gameMode}:{history.points.length}</div>
    ),
}));

const history: RatingHistory[] = [
    {
        gameMode: "Blitz",
        points: [
            { date: new Date(Date.UTC(2025, 0, 1)), rating: 1500 },
            { date: new Date(Date.UTC(2026, 0, 1)), rating: 1600 },
        ],
    },
    {
        gameMode: "Rapid",
        points: [{ date: new Date(Date.UTC(2026, 0, 1)), rating: 1700 }],
    },
];

afterEach(() => {
    vi.useRealTimers();
});

describe("RatingHistoryPanel", () => {
    it("shows a message when no rating history is available", () => {
        render(<RatingHistoryPanel ratingHistory={[]} selectedMode="" onModeChange={() => {}} />);
        expect(screen.getByText("No rating history available.")).toBeTruthy();
    });

    it("renders chart and lets the user change mode and time range", () => {
        const onModeChange = vi.fn();
        render(<RatingHistoryPanel ratingHistory={history} selectedMode="Blitz" onModeChange={onModeChange} />);

        expect(screen.getByTestId("rating-chart").textContent).toBe("Blitz:2");

        fireEvent.mouseDown(screen.getByLabelText("Game Mode"));
        fireEvent.click(screen.getByRole("option", { name: "Rapid" }));
        expect(onModeChange).toHaveBeenCalledWith("Rapid");

        // Fix "now" so the 1M filter excludes the sample points deterministically.
        vi.useFakeTimers();
        vi.setSystemTime(new Date(Date.UTC(2026, 5, 1)));
        fireEvent.click(screen.getByRole("button", { name: "1M" }));
        // The chart mock should no longer be rendered when the range has no points.
        expect(screen.queryByTestId("rating-chart")).toBeNull();
    });

    it("shows a single-point message when only one rating is in range", () => {
        render(<RatingHistoryPanel ratingHistory={[history[1]]} selectedMode="Rapid" onModeChange={() => {}} />);
        expect(screen.getByText("Only one rating for this time range: 1700")).toBeTruthy();
    });
});
