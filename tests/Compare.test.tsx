/**
 * Tests for the Compare page (Epic 8).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider } from "../src/context/AuthProvider";
import { Compare } from "../src/pages/Compare";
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
                    <Route path="/login" element={<h1>Log in</h1>} />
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

        expect((await screen.findByRole("alert")).textContent).toBe('Player "nobody123" was not found on Lichess.');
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
