import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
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
        expect(fetchMock).toHaveBeenCalledWith("https://lichess.org/game/export/abcd1234?moves=true", {
            method: "GET",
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
