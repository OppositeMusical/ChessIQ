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

describe("GameFinder loading, errors and empty states (Epic 10)", () => {
    it("shows a loading message until the games arrive (US-55)", async () => {
        let finish!: (games: unknown[]) => void;
        fetchRecentGamesMock.mockReturnValueOnce(new Promise((resolve) => { finish = resolve; }));
        renderFinder();

        expect(screen.getByRole("status").textContent).toBe("Loading Magnus's recent games...");
        finish([makeGame({ id: "g1" })]);
        expect(await screen.findByRole("link", { name: "Magnus vs. Hikaru" })).toBeTruthy();
        expect(screen.queryByRole("status")).toBeNull();
    });

    it("explains a failure and can try again (US-56, US-57)", async () => {
        fetchRecentGamesMock
            .mockRejectedValueOnce(new Error("Couldn't reach Lichess. Check your internet connection and try again."))
            .mockResolvedValueOnce([makeGame({ id: "g1" })]);
        renderFinder();

        expect(await screen.findByText("Couldn't reach Lichess. Check your internet connection and try again.")).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Try again" }));

        expect(await screen.findByRole("link", { name: "Magnus vs. Hikaru" })).toBeTruthy();
        expect(fetchRecentGamesMock).toHaveBeenCalledTimes(2);
    });

    it("says when the player has no games (US-58)", async () => {
        fetchRecentGamesMock.mockResolvedValueOnce([]);
        renderFinder();

        expect(await screen.findByText("No games yet")).toBeTruthy();
        expect(screen.getByText("Lichess has no recent games for Magnus.")).toBeTruthy();
    });

    it("says when no game matches the filters, and can clear them (US-58)", async () => {
        fetchRecentGamesMock.mockResolvedValueOnce([makeGame({ id: "g1" })]);
        renderFinder();
        await screen.findByRole("link", { name: "Magnus vs. Hikaru" });

        fireEvent.change(screen.getByPlaceholderText("Filter by opponent"), { target: { value: "nobody" } });
        expect(screen.getByText("No games match these filters")).toBeTruthy();

        fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
        expect(screen.getByRole("link", { name: "Magnus vs. Hikaru" })).toBeTruthy();
        expect((screen.getByPlaceholderText("Filter by opponent") as HTMLInputElement).value).toBe("");
    });

    it("treats the opponent filter as plain text, so symbols can't break the page", async () => {
        fetchRecentGamesMock.mockResolvedValueOnce([makeGame({ id: "g1" })]);
        renderFinder();
        await screen.findByRole("link", { name: "Magnus vs. Hikaru" });

        // "(" used to be read as the start of a regular expression and threw an error.
        fireEvent.change(screen.getByPlaceholderText("Filter by opponent"), { target: { value: "(" } });
        expect(screen.getByText("No games match these filters")).toBeTruthy();
    });
});
