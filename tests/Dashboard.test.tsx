/**
 * Tests for the personalized dashboard (Epic 9).
 */
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../src/context/AuthProvider";
import { Dashboard } from "../src/pages/Dashboard";
import { Login } from "../src/pages/Login";
import { ProtectedRoute } from "../src/routes/ProtectedRoute";
import { FavoriteButton } from "../src/components/dashboard/FavoriteButton";
import { BookmarkGameButton } from "../src/components/dashboard/BookmarkGameButton";
import { login, logout, register } from "../src/services/authService";
import { addFavorite, getFavorites } from "../src/services/favoritesService";
import { addBookmark, getBookmarks } from "../src/services/bookmarkService";
import { getGoals } from "../src/services/goalService";
import { makeUser, mockLichess } from "./lichessMock";

function renderAt(url: string, extra?: ReactNode) {
    render(
        <MemoryRouter initialEntries={[url]}>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route element={<ProtectedRoute />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                    </Route>
                    <Route path="/test" element={extra} />
                </Routes>
            </AuthProvider>
        </MemoryRouter>,
    );
}

// The <section> for a dashboard list, found by its heading.
const section = (name: string) => screen.getByRole("region", { name });

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("Dashboard (US-47)", () => {
    it("sends logged-out visitors to the login page", () => {
        renderAt("/dashboard");
        expect(screen.queryByText(/Welcome back/)).toBeNull();
        expect(screen.getByRole("heading", { level: 1, name: /log in/i })).toBeTruthy();
    });

    it("greets the user and shows an empty state for each section", async () => {
        await register("demo", "password1");
        renderAt("/dashboard");

        expect(screen.getByRole("heading", { level: 1, name: "Welcome back, demo" })).toBeTruthy();
        expect(within(section("Favorite players")).getByText(/No favorites yet/)).toBeTruthy();
        expect(within(section("Bookmarked games")).getByText(/No bookmarked games yet/)).toBeTruthy();
        expect(within(section("Rating goals")).getByText(/No goals yet/)).toBeTruthy();
    });
});

describe("Favorites (US-48, US-49)", () => {
    it("stars and un-stars a player from the button", async () => {
        const { session } = (await register("demo", "password1")) as { session: { userId: string } };
        renderAt("/test", <FavoriteButton username="Magnus" />);

        fireEvent.click(screen.getByRole("button", { name: "Add to favorites" }));
        expect(getFavorites(session.userId).map((f) => f.username)).toEqual(["Magnus"]);

        fireEvent.click(screen.getByRole("button", { name: "Favorited" }));
        expect(getFavorites(session.userId)).toEqual([]);
    });

    it("asks logged-out users to log in", () => {
        renderAt("/test", <FavoriteButton username="Magnus" />);
        expect(screen.getByRole("link", { name: "Log in to favorite" })).toBeTruthy();
    });

    it("lists favorites as profile links and removes them", async () => {
        const { session } = (await register("demo", "password1")) as { session: { userId: string } };
        addFavorite(session.userId, "Magnus");
        renderAt("/dashboard");

        const favorites = section("Favorite players");
        expect(within(favorites).getByRole("link", { name: /Magnus/ }).getAttribute("href")).toBe("/players/Magnus");

        fireEvent.click(within(favorites).getByRole("button", { name: "Remove Magnus from favorites" }));
        expect(within(favorites).getByText(/No favorites yet/)).toBeTruthy();
        expect(getFavorites(session.userId)).toEqual([]);
    });
});

describe("Bookmarks (US-50)", () => {
    const game = { gameId: "abcd1234", white: "Magnus", black: "Hikaru", result: "1-0", perf: "blitz" };

    it("bookmarks a game from the button", async () => {
        const { session } = (await register("demo", "password1")) as { session: { userId: string } };
        renderAt("/test", <BookmarkGameButton game={game} />);

        fireEvent.click(screen.getByRole("button", { name: "Bookmark game" }));
        expect(getBookmarks(session.userId)[0]).toMatchObject(game);
    });

    it("lists bookmarks as links to the game page", async () => {
        const { session } = (await register("demo", "password1")) as { session: { userId: string } };
        addBookmark(session.userId, game);
        renderAt("/dashboard");

        const link = within(section("Bookmarked games")).getByRole("link", { name: /Magnus vs Hikaru/ });
        expect(link.getAttribute("href")).toBe("/games/abcd1234");
        expect(link.textContent).toContain("blitz · 1-0");
    });
});

describe("Persistence between sessions (US-51)", () => {
    it("keeps favorites after logging out and back in", async () => {
        const first = (await register("demo", "password1")) as { session: { userId: string } };
        addFavorite(first.session.userId, "Magnus");
        logout();
        await login("demo", "password1");

        renderAt("/dashboard");
        expect(within(section("Favorite players")).getByText("Magnus")).toBeTruthy();
    });

    it("doesn't show one account's favorites to another", async () => {
        const first = (await register("alice", "password1")) as { session: { userId: string } };
        addFavorite(first.session.userId, "Magnus");
        logout();
        await register("bob_1", "password1");

        renderAt("/dashboard");
        expect(within(section("Favorite players")).queryByText("Magnus")).toBeNull();
    });
});

describe("Rating goals (US-52)", () => {
    const usernameInput = () => screen.getByLabelText("Lichess username");
    const targetInput = () => screen.getByLabelText("Target rating");

    it("validates the form before calling Lichess", async () => {
        const fetchMock = mockLichess({});
        await register("demo", "password1");
        renderAt("/dashboard");

        fireEvent.click(screen.getByRole("button", { name: "Add goal" }));
        expect(screen.getByText("Please enter a Lichess username.")).toBeTruthy();
        expect(screen.getByText("Enter a target rating.")).toBeTruthy();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("adds a goal and shows progress from the current rating", async () => {
        mockLichess({
            "/api/user/magnus": makeUser("Magnus", { perfs: { blitz: { games: 10, rating: 1500, rd: 50, prog: 0 } } }),
        });
        const { session } = (await register("demo", "password1")) as { session: { userId: string } };
        renderAt("/dashboard");

        fireEvent.change(usernameInput(), { target: { value: "magnus" } });
        fireEvent.change(targetInput(), { target: { value: "2000" } });
        fireEvent.click(screen.getByRole("button", { name: "Add goal" }));

        // findBy… waits for the async Lichess request to finish.
        expect(await screen.findByText("Current rating 1500. 500 to go.")).toBeTruthy();
        expect(screen.getByText("Magnus · blitz → 2000")).toBeTruthy();
        expect(getGoals(session.userId)).toHaveLength(1);
    });

    it("shows Lichess's error and saves nothing for an unknown player", async () => {
        mockLichess({});
        const { session } = (await register("demo", "password1")) as { session: { userId: string } };
        renderAt("/dashboard");

        fireEvent.change(usernameInput(), { target: { value: "nobody" } });
        fireEvent.change(targetInput(), { target: { value: "2000" } });
        fireEvent.click(screen.getByRole("button", { name: "Add goal" }));

        expect(await screen.findByText(/was not found on Lichess/)).toBeTruthy();
        expect(getGoals(session.userId)).toEqual([]);
    });
});
