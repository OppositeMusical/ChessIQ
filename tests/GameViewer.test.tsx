import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import GameViewer from "../src/pages/GameViewer";
import { makeGame } from "./gameMock";

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("GameViewer page", () => {
    it("loads the game and renders players, board, and navigator", async () => {
        const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
            new Response(JSON.stringify(makeGame()), { status: 200, headers: { "Content-Type": "application/json" } }),
        );
        vi.stubGlobal("fetch", fetchMock);

        render(
            <MemoryRouter initialEntries={["/games/abcd1234"]}>
                <Routes>
                    <Route path="/games/:gameId" element={<GameViewer />} />
                </Routes>
            </MemoryRouter>,
        );

        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
        // Epic 10: the download goes through apiClient now (queue and rate limits),
        // which sends a GET with the same Accept header.
        expect(fetchMock).toHaveBeenCalledWith("https://lichess.org/game/export/abcd1234?moves=true", {
            headers: { Accept: "application/json" },
        });

        expect(await screen.findByRole("heading", { name: "Magnus (white) vs. Hikaru (black)" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Next" })).toBeTruthy();
        expect(screen.getByRole("slider")).toBeTruthy();
        expect(document.querySelectorAll(".chessboard p")).toHaveLength(64);
    });

    it("falls back to unknown users when player info is missing", async () => {
        const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
            new Response(JSON.stringify(makeGame({ players: { white: {}, black: {} } })), {
                status: 200,
                headers: { "Content-Type": "application/json" },
            }),
        );
        vi.stubGlobal("fetch", fetchMock);

        render(
            <MemoryRouter initialEntries={["/games/abcd1234"]}>
                <Routes>
                    <Route path="/games/:gameId" element={<GameViewer />} />
                </Routes>
            </MemoryRouter>,
        );

        expect(await screen.findByText("Unknown user (white) vs. Unknown user (black)")).toBeTruthy();
    });
});

describe("GameViewer loading and errors (Epic 10)", () => {
    function renderViewer() {
        render(
            <MemoryRouter initialEntries={["/games/abcd1234"]}>
                <Routes>
                    <Route path="/games/:gameId" element={<GameViewer />} />
                </Routes>
            </MemoryRouter>,
        );
    }

    it("shows a loading message, then the game as the page's heading (US-55)", async () => {
        vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(makeGame()), { status: 200 })));
        renderViewer();

        expect(screen.getByRole("status").textContent).toBe("Loading game...");
        expect(await screen.findByRole("heading", { level: 1, name: "Magnus (white) vs. Hikaru (black)" })).toBeTruthy();
    });

    it("explains a missing game and can try again (US-56, US-57)", async () => {
        const fetchMock = vi.fn<typeof fetch>()
            .mockResolvedValueOnce(new Response("", { status: 404 }))
            .mockResolvedValueOnce(new Response(JSON.stringify(makeGame()), { status: 200 }));
        vi.stubGlobal("fetch", fetchMock);
        renderViewer();

        expect(await screen.findByText(
            "Lichess couldn't find this game. Check the link, or open the game from a player's game list.",
        )).toBeTruthy();

        fireEvent.click(screen.getByRole("button", { name: "Try again" }));
        expect(await screen.findByRole("heading", { level: 1, name: "Magnus (white) vs. Hikaru (black)" })).toBeTruthy();
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });
});
