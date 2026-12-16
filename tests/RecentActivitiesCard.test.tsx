import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { RecentActivitiesCard } from "../src/components/players/RecentActivitiesCard";
import type { PlayerActivity } from "../src/types/player";

const { fetchPlayerActivityMock } = vi.hoisted(() => ({
    fetchPlayerActivityMock: vi.fn(),
}));

vi.mock("../src/services/playerService", () => ({
    fetchPlayerActivity: fetchPlayerActivityMock,
}));

function makeActivities(): PlayerActivity[] {
    return [
        {
            interval: { start: Date.UTC(2026, 2, 10), end: Date.UTC(2026, 2, 11) },
            games: {
                blitz: { win: 2, loss: 1, draw: 0, rp: { before: 1500, after: 1512 } },
            },
            puzzles: { score: { win: 3, loss: 1, draw: 0, rp: { before: 1800, after: 1795 } } },
            follows: { in: { ids: ["Alice", "Bob"], nb: 3 } },
        } as PlayerActivity,
        {
            interval: { start: Date.UTC(2026, 2, 11), end: Date.UTC(2026, 2, 12) },
            games: {},
        } as PlayerActivity,
    ];
}

describe("RecentActivitiesCard", () => {
    it("renders recent activity entries", async () => {
        fetchPlayerActivityMock.mockResolvedValueOnce(makeActivities());

        render(
            <MemoryRouter>
                <RecentActivitiesCard username="Magnus" />
            </MemoryRouter>,
        );

        expect(await screen.findByText("Recent Activities")).toBeTruthy();
        expect(screen.getByText(/Attempted/i)).toBeTruthy();
        expect(screen.getByText(/Blitz/i)).toBeTruthy();
        expect(screen.getByText(/Gained/i)).toBeTruthy();
        // follower names are rendered as links
        expect(screen.getByRole("link", { name: "Alice" }).getAttribute("href")).toBe("/players/Alice");
        expect(screen.getByRole("link", { name: "Bob" })).toBeTruthy();
        expect(screen.getByText(/and 1 more/)).toBeTruthy();
    });

    it("shows an empty message when there are no relevant activities", async () => {
        fetchPlayerActivityMock.mockResolvedValueOnce([
            { interval: { start: Date.UTC(2026, 2, 10), end: Date.UTC(2026, 2, 11) }, games: {} } as PlayerActivity,
        ]);

        render(
            <MemoryRouter>
                <RecentActivitiesCard username="Magnus" />
            </MemoryRouter>,
        );
        expect(await screen.findByText("No recent activities available.")).toBeTruthy();
    });

    it("shows an error when loading fails", async () => {
        fetchPlayerActivityMock.mockRejectedValueOnce(new Error("Nope"));

        render(
            <MemoryRouter>
                <RecentActivitiesCard username="Magnus" />
            </MemoryRouter>,
        );
        expect(await screen.findByText("Nope")).toBeTruthy();
    });
});
