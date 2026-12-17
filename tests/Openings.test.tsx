/**
 * Tests for the Openings page (Epic 6).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { Openings } from "../src/pages/Openings";
import { fetchGamesForAnalysis } from "../src/services/openingService";
import type { LichessGame } from "../src/types/comparison";
import { makeGame } from "./gameMock";
import { mockLichess } from "./lichessMock";

const PATH = "/api/games/user/magnus";
// Lichess sends games as NDJSON: one JSON object per line.
const ndjson = (...games: Partial<LichessGame>[]) => games.map((game) => JSON.stringify(makeGame(game))).join("\n");

const asBlack: LichessGame["players"] = {
    white: { user: { id: "hikaru", name: "Hikaru" } },
    black: { user: { id: "magnus", name: "Magnus" } },
};

function renderPage() {
    render(
        <MemoryRouter initialEntries={["/players/Magnus/openings"]}>
            <Routes>
                <Route path="/players/:username/openings" element={<Openings />} />
            </Routes>
        </MemoryRouter>,
    );
}

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("fetchGamesForAnalysis", () => {
    it("asks for moves and openings, and downloads only once", async () => {
        const fetchMock = mockLichess({ [PATH]: ndjson({}) });
        await Promise.all([fetchGamesForAnalysis("Magnus"), fetchGamesForAnalysis("magnus")]);

        expect(fetchMock).toHaveBeenCalledTimes(1);
        const query = new URL(String(fetchMock.mock.calls[0][0])).searchParams;
        expect(query.get("moves")).toBe("true");
        expect(query.get("opening")).toBe("true");
        expect(query.get("max")).toBe("100");
    });
});

describe("Openings page", () => {
    it("shows usage and win rates split by color (US-29, US-30, US-31)", async () => {
        mockLichess({ [PATH]: ndjson({ id: "1" }, { id: "2", winner: "black" }, { id: "3", winner: "black", players: asBlack }) });
        renderPage();

        const row = await screen.findByRole("row", { name: /Sicilian Defense/ });
        const cells = within(row).getAllByRole("cell").map((cell) => cell.textContent);
        expect(cells).toEqual(["3 (100%)", "67%2-0-1 W-D-L", "50%1-0-1 W-D-L", "100%1-0-0 W-D-L"]);
    });

    it("filters the heatmap by color (US-32)", async () => {
        mockLichess({ [PATH]: ndjson({ id: "1", moves: "e4 e5" }, { id: "2", moves: "e4 c5", players: asBlack }) });
        renderPage();

        await screen.findByRole("img", { name: /Heatmap of 2 moves in 2 games/ });
        fireEvent.click(screen.getByRole("button", { name: "As Black" }));
        expect(screen.getByRole("img", { name: /Heatmap of 1 moves in 1 games. Busiest square: c5/ })).toBeTruthy();
    });

    it("shows playing style (US-33)", async () => {
        mockLichess({ [PATH]: ndjson({ moves: "e4 d5 exd5 Qxd5" }) });
        renderPage();
        const style = await screen.findByRole("region", { name: "Playing style" });
        expect(within(style).getByText("1.0 per game")).toBeTruthy();
        expect(within(style).getByText("2 moves on average")).toBeTruthy();
    });

    it("shows 10 openings until asked for the rest", async () => {
        const games = Array.from({ length: 12 }, (_, i) => ({ id: `${i}`, opening: { eco: "A00", name: `Opening ${i}`, ply: 2 } }));
        mockLichess({ [PATH]: ndjson(...games) });
        renderPage();

        fireEvent.click(await screen.findByRole("button", { name: "Show all 12 openings" }));
        expect(screen.getAllByRole("row")).toHaveLength(14); // 12 + the header + "All games".
    });

    it("says how many games were left out", async () => {
        mockLichess({ [PATH]: ndjson({ id: "1" }, { id: "2", status: "aborted" }) });
        renderPage();
        expect(await screen.findByText(/Left out as unfinished or variants: 1/)).toBeTruthy();
    });

    it("shows a message when there are no games", async () => {
        mockLichess({ [PATH]: "" });
        renderPage();
        expect(await screen.findByText(/no finished standard games/)).toBeTruthy();
    });

    it("shows an error and can try again", async () => {
        mockLichess({});
        renderPage();
        expect(await screen.findByText(/couldn't find games for "Magnus"/)).toBeTruthy();

        mockLichess({ [PATH]: ndjson({}) });
        fireEvent.click(screen.getByRole("button", { name: "Try again" }));
        expect(await screen.findByRole("row", { name: /Sicilian Defense/ })).toBeTruthy();
    });
});
