import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider } from "../src/context/AuthProvider";
import { BookmarkGameButton } from "../src/components/dashboard/BookmarkGameButton";
import { register } from "../src/services/authService";
import { getBookmarks } from "../src/services/bookmarkService";

const game = { gameId: "abcd1234", white: "Magnus", black: "Hikaru", result: "1-0", perf: "blitz" as const };

function LoginLocation() {
    const location = useLocation();
    const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;
    return <p>Login page from {from ?? "none"}</p>;
}

describe("BookmarkGameButton", () => {
    it("asks logged-out users to log in and preserves the current location", () => {
        render(
            <MemoryRouter initialEntries={["/games/abcd1234"]}>
                <AuthProvider>
                    <Routes>
                        <Route path="/games/:gameId" element={<BookmarkGameButton game={game} />} />
                        <Route path="/login" element={<LoginLocation />} />
                    </Routes>
                </AuthProvider>
            </MemoryRouter>,
        );

        fireEvent.click(screen.getByRole("link", { name: "Log in to bookmark" }));
        expect(screen.getByText("Login page from /games/abcd1234")).toBeTruthy();
    });

    it("toggles bookmark state for a logged-in user", async () => {
        const { session } = (await register("demo", "password1")) as { session: { userId: string } };

        render(
            <MemoryRouter>
                <AuthProvider>
                    <BookmarkGameButton game={game} />
                </AuthProvider>
            </MemoryRouter>,
        );

        const addButton = screen.getByRole("button", { name: "Bookmark game" });
        expect(addButton.getAttribute("aria-pressed")).toBe("false");
        fireEvent.click(addButton);

        expect(screen.getByRole("button", { name: "Bookmarked" }).getAttribute("aria-pressed")).toBe("true");
        expect(getBookmarks(session.userId)[0]).toMatchObject(game);

        fireEvent.click(screen.getByRole("button", { name: "Bookmarked" }));
        expect(screen.getByRole("button", { name: "Bookmark game" }).getAttribute("aria-pressed")).toBe("false");
        expect(getBookmarks(session.userId)).toEqual([]);
    });
});
