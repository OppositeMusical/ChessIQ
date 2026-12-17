import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../src/context/AuthProvider";
import GameFinder from "../src/pages/GameFinder";
import { makeGame } from "./gameMock";

const { fetchRecentGamesMock } = vi.hoisted(() => ({
    fetchRecentGamesMock: vi.fn(),
}));

vi.mock("../src/services/comparisonService", () => ({
    fetchRecentGames: fetchRecentGamesMock,
}));

function renderFinder() {
    render(
        <MemoryRouter initialEntries={["/players/Magnus/games"]}>
            <AuthProvider>
                <Routes>
                    <Route path="/players/:username/games" element={<GameFinder />} />
                </Routes>
            </AuthProvider>
        </MemoryRouter>,
    );
}

afterEach(() => {
    fetchRecentGamesMock.mockReset();
});

describe("GameFinder page", () => {
    it("loads and renders recent games for the route user", async () => {
        fetchRecentGamesMock.mockResolvedValueOnce([
            makeGame({ id: "g1" }),
            makeGame({
                id: "g2",
                players: {
                    white: { user: { id: "other", name: "Other" } },
                    black: { user: { id: "magnus", name: "Magnus" } },
                },
                winner: "black",
            }),
        ]);

        renderFinder();

        expect(screen.getByRole("heading", { level: 1, name: "Magnus" })).toBeTruthy();
        await waitFor(() => expect(fetchRecentGamesMock).toHaveBeenCalledWith("Magnus", 100));
        expect(await screen.findByRole("link", { name: "Magnus vs. Hikaru" })).toBeTruthy();
        expect(screen.getByRole("link", { name: "Magnus vs. Other" })).toBeTruthy();
    });

    it("links to the player's openings page (Epic 6)", async () => {
        fetchRecentGamesMock.mockResolvedValueOnce([]);

        renderFinder();

        const link = screen.getByRole("link", { name: "Openings and playing style" });
        expect(link.getAttribute("href")).toBe("/players/Magnus/openings");
        await waitFor(() => expect(fetchRecentGamesMock).toHaveBeenCalled());
    });

    it("filters by opponent name and result", async () => {
        fetchRecentGamesMock.mockResolvedValueOnce([
            makeGame({ id: "g1", players: { white: { user: { id: "magnus", name: "Magnus" } }, black: { user: { id: "hikaru", name: "Hikaru" } } }, winner: "white" }),
            makeGame({ id: "g2", players: { white: { user: { id: "alireza", name: "Alireza" } }, black: { user: { id: "magnus", name: "Magnus" } } }, winner: "white" }),
        ]);

        renderFinder();
        await screen.findByRole("link", { name: "Magnus vs. Hikaru" });

        fireEvent.change(screen.getByPlaceholderText("Filter by opponent"), { target: { value: "ali" } });
        expect(screen.queryByRole("link", { name: "Magnus vs. Hikaru" })).toBeNull();
        expect(screen.getByRole("link", { name: "Magnus vs. Alireza" })).toBeTruthy();

        fireEvent.mouseDown(screen.getByRole("combobox"));
        fireEvent.click(screen.getByRole("option", { name: "Victories" }));
        expect(screen.queryByRole("link", { name: "Magnus vs. Alireza" })).toBeNull();

        fireEvent.mouseDown(screen.getByRole("combobox"));
        fireEvent.click(screen.getByRole("option", { name: "Defeats" }));
        expect(screen.getByRole("link", { name: "Magnus vs. Alireza" })).toBeTruthy();
    });
});
