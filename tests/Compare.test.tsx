/**
 * Tests for the Compare page (Epic 8).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider } from "../src/context/AuthProvider";
import { Compare } from "../src/pages/Compare";
import { Login } from "../src/pages/Login";
import { getSession, logout, register } from "../src/services/authService";
import { getSavedComparisons, saveComparison } from "../src/services/savedComparisonService";
import { makeUser, mockLichess } from "./lichessMock";

// Shows the current URL so tests can check what the page put in it.
function LocationProbe() {
    const location = useLocation();
    return <p data-testid="location">{location.pathname + location.search}</p>;
}

function renderCompare(url = "/compare") {
    render(
        <MemoryRouter initialEntries={[url]}>
            <AuthProvider>
                <Routes>
                    <Route path="/compare" element={<Compare />} />
                    <Route path="/login" element={<Login />} />
                </Routes>
                <LocationProbe />
            </AuthProvider>
        </MemoryRouter>,
    );
}

const playerAInput = () => screen.getByLabelText("First player") as HTMLInputElement;
const playerBInput = () => screen.getByLabelText("Second player") as HTMLInputElement;
const compareButton = () => screen.getByRole("button", { name: "Compare" });
const currentUrl = () => screen.getByTestId("location").textContent;

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("Searching for two players (US-40)", () => {
    it("shows an empty form and loads nothing at first", () => {
        const fetchMock = mockLichess({});
        renderCompare();

        expect(screen.getByRole("heading", { level: 1, name: "Compare players" })).toBeTruthy();
        expect(playerAInput().value).toBe("");
        expect(playerBInput().value).toBe("");
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("shows a message for each empty field and focuses the first", () => {
        renderCompare();
        fireEvent.click(compareButton());

        expect(screen.getAllByText("Please enter a Lichess username.")).toHaveLength(2);
        expect(playerAInput().getAttribute("aria-invalid")).toBe("true");
        expect(document.activeElement).toBe(playerAInput());
        expect(currentUrl()).toBe("/compare");
    });

    it("rejects comparing a player with themselves", () => {
        renderCompare();
        fireEvent.change(playerAInput(), { target: { value: "Magnus" } });
        fireEvent.change(playerBInput(), { target: { value: "magnus" } });
        fireEvent.click(compareButton());

        expect(screen.getByText("Choose a different player to compare with.")).toBeTruthy();
        expect(document.activeElement).toBe(playerBInput());
    });

    it("swaps the two players", () => {
        renderCompare();
        fireEvent.change(playerAInput(), { target: { value: "magnus" } });
        fireEvent.change(playerBInput(), { target: { value: "hikaru" } });
        fireEvent.click(screen.getByRole("button", { name: "Swap players" }));

        expect(playerAInput().value).toBe("hikaru");
        expect(playerBInput().value).toBe("magnus");
    });

    it("puts both players in the URL and loads them", async () => {
        mockLichess({
            "/api/user/magnus": makeUser("Magnus", { title: "GM" }),
            "/api/user/hikaru": makeUser("Hikaru"),
        });
        renderCompare();
        fireEvent.change(playerAInput(), { target: { value: " magnus " } });
        fireEvent.change(playerBInput(), { target: { value: "hikaru" } });
        fireEvent.click(compareButton());

        expect(currentUrl()).toBe("/compare?p1=magnus&p2=hikaru");
        expect(screen.getByText("Loading players...")).toBeTruthy();
        const heading = await screen.findByRole("heading", { level: 2, name: /vs/ });
        expect(heading.textContent).toBe("GMMagnus vs Hikaru");
    });

    it("loads a comparison straight from the URL", async () => {
        mockLichess({
            "/api/user/magnus": makeUser("Magnus"),
            "/api/user/hikaru": makeUser("Hikaru"),
        });
        renderCompare("/compare?p1=magnus&p2=hikaru");

        expect(playerAInput().value).toBe("magnus");
        expect(await screen.findByRole("heading", { level: 2, name: "Magnus vs Hikaru" })).toBeTruthy();
    });

    it("says which player wasn't found", async () => {
        mockLichess({ "/api/user/magnus": makeUser("Magnus") });
        renderCompare("/compare?p1=magnus&p2=nobody123");

        // The alert also holds the "Try again" button (Epic 10), so check the message itself.
        const alert = await screen.findByRole("alert");
        expect(within(alert).getByText('Player "nobody123" was not found on Lichess.')).toBeTruthy();
    });

    it("ignores invalid usernames typed into the URL", () => {
        const fetchMock = mockLichess({});
        renderCompare("/compare?p1=magnus&p2=magnus");
        expect(fetchMock).not.toHaveBeenCalled();
    });
});

describe("Ratings side by side (US-41)", () => {
    it("shows both ratings and the difference for each mode", async () => {
        mockLichess({
            "/api/user/magnus": makeUser("Magnus", { perfs: { blitz: { rating: 2900, games: 500, rd: 45, prog: 3 } } }),
            "/api/user/hikaru": makeUser("Hikaru", { perfs: { blitz: { rating: 2850, games: 900, rd: 45, prog: -2 } } }),
        });
        renderCompare("/compare?p1=magnus&p2=hikaru");

        const row = await screen.findByRole("row", { name: /Blitz/ });
        expect(row.textContent).toBe("Blitz29002850+50");
        expect(screen.getByRole("columnheader", { name: "Magnus" })).toBeTruthy();
    });

    it("says so when neither player has a rating", async () => {
        mockLichess({
            "/api/user/magnus": makeUser("Magnus"),
            "/api/user/hikaru": makeUser("Hikaru"),
        });
        renderCompare("/compare?p1=magnus&p2=hikaru");
        expect(await screen.findByText("Neither player has a rating yet.")).toBeTruthy();
    });
});

describe("Rating histories on one graph (US-42)", () => {
    function mockWithHistories() {
        mockLichess({
            "/api/user/magnus": makeUser("Magnus"),
            "/api/user/hikaru": makeUser("Hikaru"),
            "/api/user/magnus/rating-history": [
                { name: "bullet", points: [[2024, 0, 1, 3100]] },
                { name: "blitz", points: [[2024, 0, 1, 2900], [2024, 5, 1, 2950]] },
            ],
            "/api/user/hikaru/rating-history": [
                { name: "bullet", points: [[2024, 0, 2, 3200]] },
                { name: "blitz", points: [[2024, 2, 1, 2850]] },
            ],
        });
    }

    it("shows Blitz by default with a text summary", async () => {
        mockWithHistories();
        renderCompare("/compare?p1=magnus&p2=hikaru");

        expect(await screen.findByText("Latest Blitz ratings: Magnus 2950, Hikaru 2850.")).toBeTruthy();
        expect(screen.getByRole("button", { name: "Blitz", pressed: true })).toBeTruthy();
    });

    it("switches to another mode", async () => {
        mockWithHistories();
        renderCompare("/compare?p1=magnus&p2=hikaru");

        fireEvent.click(await screen.findByRole("button", { name: "Bullet" }));
        expect(screen.getByText("Latest Bullet ratings: Magnus 3100, Hikaru 3200.")).toBeTruthy();
    });

    it("explains when the players have no modes in common", async () => {
        mockLichess({
            "/api/user/magnus": makeUser("Magnus"),
            "/api/user/hikaru": makeUser("Hikaru"),
            "/api/user/magnus/rating-history": [{ name: "blitz", points: [[2024, 0, 1, 2900]] }],
            "/api/user/hikaru/rating-history": [{ name: "bullet", points: [[2024, 0, 1, 3200]] }],
        });
        renderCompare("/compare?p1=magnus&p2=hikaru");
        expect(await screen.findByText(/don't have rating history in any of the same game modes/)).toBeTruthy();
    });

    it("names the player when Lichess sends no history for them", async () => {
        mockLichess({
            "/api/user/magnus": makeUser("Magnus"),
            "/api/user/hikaru": makeUser("Hikaru"),
            "/api/user/magnus/rating-history": [{ name: "blitz", points: [[2024, 0, 1, 2900]] }],
            "/api/user/hikaru/rating-history": [],
        });
        renderCompare("/compare?p1=magnus&p2=hikaru");
        expect(await screen.findByText("Lichess has no rating history for Hikaru, so there's nothing to chart.")).toBeTruthy();
    });

    it("names both players when neither has history", async () => {
        mockLichess({
            "/api/user/magnus": makeUser("Magnus"),
            "/api/user/hikaru": makeUser("Hikaru"),
            "/api/user/magnus/rating-history": [{ name: "blitz", points: [] }],
            "/api/user/hikaru/rating-history": [],
        });
        renderCompare("/compare?p1=magnus&p2=hikaru");
        expect(
            await screen.findByText("Lichess has no rating history for Magnus or Hikaru, so there's nothing to chart."),
        ).toBeTruthy();
    });
});

describe("Head-to-head results (US-43)", () => {
    const profiles = {
        "/api/user/magnus": makeUser("Magnus"),
        "/api/user/hikaru": makeUser("Hikaru"),
    };

    it("shows each player's score and the number of games", async () => {
        mockLichess({ ...profiles, "/api/crosstable/magnus/hikaru": { users: { magnus: 12.5, hikaru: 7.5 }, nbGames: 20 } });
        renderCompare("/compare?p1=magnus&p2=hikaru");

        expect(await screen.findByText("12½")).toBeTruthy();
        expect(screen.getByText("7½")).toBeTruthy();
        expect(screen.getByText("over 20 games")).toBeTruthy();
    });

    it("says when the players have never played each other", async () => {
        mockLichess({ ...profiles, "/api/crosstable/magnus/hikaru": { users: { magnus: 0, hikaru: 0 }, nbGames: 0 } });
        renderCompare("/compare?p1=magnus&p2=hikaru");

        expect(await screen.findByText("Magnus and Hikaru haven't played each other on Lichess.")).toBeTruthy();
    });
});

describe("Win rates and opening preferences (US-44)", () => {
    // Two NDJSON games for `id`: a win with the Sicilian and a draw with the French.
    function gamesFor(id: string) {
        const me = { user: { id, name: id } };
        const other = { user: { id: "someone", name: "someone" } };
        return [
            { id: "g1", rated: true, speed: "blitz", perf: "blitz", status: "mate", winner: "white",
              players: { white: me, black: other }, opening: { eco: "B90", name: "Sicilian Defense: Najdorf Variation", ply: 11 } },
            { id: "g2", rated: true, speed: "blitz", perf: "blitz", status: "draw",
              players: { white: other, black: me }, opening: { eco: "C00", name: "French Defense", ply: 2 } },
        ].map((g) => JSON.stringify(g)).join("\n");
    }

    it("only downloads games after the button is clicked", async () => {
        const fetchMock = mockLichess({
            "/api/user/magnus": makeUser("Magnus"),
            "/api/user/hikaru": makeUser("Hikaru"),
            "/api/games/user/magnus": gamesFor("magnus"),
            "/api/games/user/hikaru": gamesFor("hikaru"),
        });
        renderCompare("/compare?p1=magnus&p2=hikaru");

        const button = await screen.findByRole("button", { name: "Load recent games" });
        const gameRequests = () => fetchMock.mock.calls.filter(([url]) => String(url).includes("/api/games/"));
        expect(gameRequests()).toHaveLength(0);

        fireEvent.click(button);
        expect(await screen.findAllByText("Based on the last 2 finished games")).toHaveLength(2);
        expect(gameRequests()).toHaveLength(2);
        expect(screen.getAllByText("Won 1 · Drew 1 · Lost 0")).toHaveLength(2);
        expect(screen.getAllByText("Sicilian Defense: 1 (50%)")).toHaveLength(2);
    });

    it("links each player to their full openings page (Epic 6)", async () => {
        mockLichess({
            "/api/user/magnus": makeUser("Magnus"),
            "/api/user/hikaru": makeUser("Hikaru"),
            "/api/games/user/magnus": gamesFor("magnus"),
            "/api/games/user/hikaru": gamesFor("hikaru"),
        });
        renderCompare("/compare?p1=magnus&p2=hikaru");

        fireEvent.click(await screen.findByRole("button", { name: "Load recent games" }));
        const magnusLink = await screen.findByRole("link", { name: "See full analysis for Magnus" });
        const hikaruLink = screen.getByRole("link", { name: "See full analysis for Hikaru" });
        expect(magnusLink.getAttribute("href")).toBe("/players/Magnus/openings");
        expect(hikaruLink.getAttribute("href")).toBe("/players/Hikaru/openings");
    });

    it("shows an error if the games can't be loaded", async () => {
        mockLichess({
            "/api/user/magnus": makeUser("Magnus"),
            "/api/user/hikaru": makeUser("Hikaru"),
        });
        renderCompare("/compare?p1=magnus&p2=hikaru");

        fireEvent.click(await screen.findByRole("button", { name: "Load recent games" }));
        expect(await screen.findByText("Couldn't load magnus's games (HTTP 404).")).toBeTruthy();
    });
});

describe("Saving comparisons (US-45)", () => {
    function mockProfiles() {
        mockLichess({
            "/api/user/magnus": makeUser("Magnus"),
            "/api/user/hikaru": makeUser("Hikaru"),
        });
    }

    it("asks logged-out users to log in, then returns them to the comparison", async () => {
        await register("demo", "password1");
        logout(); // register() also logs in, so log out to start logged out.
        mockProfiles();
        renderCompare("/compare?p1=magnus&p2=hikaru");

        fireEvent.click(await screen.findByRole("link", { name: "Log in to save" }));
        fireEvent.change(screen.getByLabelText("Username"), { target: { value: "demo" } });
        fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password1" } });
        fireEvent.click(screen.getByRole("button", { name: "Log in" }));

        expect(await screen.findByRole("button", { name: "Save comparison" })).toBeTruthy();
        expect(currentUrl()).toBe("/compare?p1=magnus&p2=hikaru");
    });

    it("saves and unsaves the comparison for the logged-in user", async () => {
        await register("demo", "password1");
        mockProfiles();
        renderCompare("/compare?p1=magnus&p2=hikaru");

        fireEvent.click(await screen.findByRole("button", { name: "Save comparison" }));
        const userId = getSession()!.userId;
        expect(getSavedComparisons(userId)).toMatchObject([{ playerA: "Magnus", playerB: "Hikaru" }]);

        fireEvent.click(screen.getByRole("button", { name: "Remove from saved" }));
        expect(getSavedComparisons(userId)).toEqual([]);
    });

    it("lists saved comparisons and opens one", async () => {
        await register("demo", "password1");
        saveComparison(getSession()!.userId, "Magnus", "Hikaru");
        mockProfiles();
        renderCompare("/compare");

        fireEvent.click(screen.getByRole("link", { name: /Magnus vs Hikaru/ }));
        expect(currentUrl()).toBe("/compare?p1=Magnus&p2=Hikaru");
        expect(await screen.findByRole("button", { name: "Remove from saved" })).toBeTruthy();
    });

    it("removes a saved comparison from the list", async () => {
        await register("demo", "password1");
        saveComparison(getSession()!.userId, "Magnus", "Hikaru");
        renderCompare("/compare");

        fireEvent.click(screen.getByRole("button", { name: "Remove Magnus vs Hikaru" }));
        expect(screen.getByText(/Nothing saved yet/)).toBeTruthy();
    });

    it("shows no saved list when logged out", () => {
        renderCompare("/compare");
        expect(screen.queryByRole("heading", { name: "Saved comparisons" })).toBeNull();
    });
});

describe("Shareable comparison reports (US-46)", () => {
    function mockProfiles() {
        mockLichess({
            "/api/user/magnus": makeUser("Magnus"),
            "/api/user/hikaru": makeUser("Hikaru"),
        });
    }

    // jsdom has no clipboard, so tests add a fake one.
    function mockClipboard(writeText: (text: string) => Promise<void>) {
        Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    }

    afterEach(() => {
        Reflect.deleteProperty(navigator, "clipboard");
        vi.restoreAllMocks();
    });

    it("copies a link to this comparison", async () => {
        const writeText = vi.fn(async () => {});
        mockClipboard(writeText);
        mockProfiles();
        renderCompare("/compare?p1=magnus&p2=hikaru");

        fireEvent.click(await screen.findByRole("button", { name: "Copy link" }));

        expect(await screen.findByText("Link copied to clipboard.")).toBeTruthy();
        expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/compare?p1=magnus&p2=hikaru`);
    });

    it("shows the link to copy by hand if the clipboard is blocked", async () => {
        mockClipboard(async () => {
            throw new Error("Blocked");
        });
        mockProfiles();
        renderCompare("/compare?p1=magnus&p2=hikaru");

        fireEvent.click(await screen.findByRole("button", { name: "Copy link" }));

        const field = (await screen.findByLabelText("Comparison link")) as HTMLInputElement;
        expect(field.value).toBe(`${window.location.origin}/compare?p1=magnus&p2=hikaru`);
    });

    it("opens the print dialog", async () => {
        const print = vi.spyOn(window, "print").mockImplementation(() => {});
        mockProfiles();
        renderCompare("/compare?p1=magnus&p2=hikaru");

        fireEvent.click(await screen.findByRole("button", { name: "Print" }));
        expect(print).toHaveBeenCalled();
    });
});
