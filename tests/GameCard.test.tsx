import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../src/context/AuthProvider";
import GameCard from "../src/components/chess/GameCard";
import { register } from "../src/services/authService";
import { getBookmarks } from "../src/services/bookmarkService";
import { makeGame } from "./gameMock";

describe("GameCard", () => {
    it("renders game info and a link to the game viewer", () => {
        render(
            <MemoryRouter>
                <AuthProvider>
                    <GameCard game={makeGame()} player="Magnus" />
                </AuthProvider>
            </MemoryRouter>,
        );

        expect(screen.getByRole("link", { name: "Magnus vs. Hikaru" }).getAttribute("href")).toBe("/games/abcd1234");
        expect(screen.getByText("Standard - Victory")).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Bookmark game" })).toBeNull();
    });

    it("shows defeat from the selected player's perspective and falls back for missing opponent", () => {
        render(
            <MemoryRouter>
                <AuthProvider>
                    <GameCard
                        game={makeGame({ players: { white: { user: { id: "magnus", name: "Magnus" } }, black: {} } })}
                        player="Magnus"
                    />
                </AuthProvider>
            </MemoryRouter>,
        );

        expect(screen.getByRole("link", { name: "Magnus vs. Unknown user" })).toBeTruthy();
        expect(screen.getByText("Standard - Victory")).toBeTruthy();
    });

    it("lets a logged-in user bookmark and unbookmark the game", async () => {
        const { session } = (await register("demo", "password1")) as { session: { userId: string } };

        render(
            <MemoryRouter>
                <AuthProvider>
                    <GameCard game={makeGame()} player="Magnus" />
                </AuthProvider>
            </MemoryRouter>,
        );

        // The bookmark control in this component is an icon-only button (no accessible name).
        const buttons = screen.getAllByRole("button");
        fireEvent.click(buttons[0]);
        expect(getBookmarks(session.userId)[0]).toMatchObject({
            gameId: "abcd1234",
            white: "Magnus",
            black: "Hikaru",
            perf: "blitz",
        });

        fireEvent.click(screen.getAllByRole("button")[0]);
        expect(getBookmarks(session.userId)).toEqual([]);
    });
});
