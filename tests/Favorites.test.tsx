import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../src/context/AuthProvider";
import { Favorites } from "../src/pages/Favorites";
import { Login } from "../src/pages/Login";
import { ProtectedRoute } from "../src/routes/ProtectedRoute";
import { register } from "../src/services/authService";
import { addFavorite } from "../src/services/favoritesService";

function renderFavorites(initialEntry = "/favorites") {
    render(
        <MemoryRouter initialEntries={[initialEntry]}>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route element={<ProtectedRoute />}>
                        <Route path="/favorites" element={<Favorites />} />
                    </Route>
                </Routes>
            </AuthProvider>
        </MemoryRouter>,
    );
}

describe("Favorites page", () => {
    it("redirects logged-out users to login", () => {
        renderFavorites();
        expect(screen.getByRole("heading", { level: 1, name: /log in/i })).toBeTruthy();
        expect(screen.queryByRole("heading", { name: "Favorites" })).toBeNull();
    });

    it("shows the empty favorites state for a logged-in user", async () => {
        await register("demo", "password1");
        renderFavorites();

        expect(screen.getByRole("heading", { level: 1, name: "Favorites" })).toBeTruthy();
        expect(screen.getByText(/No favorites yet/)).toBeTruthy();
    });

    it("lists saved favorites for the logged-in user", async () => {
        const { session } = (await register("demo", "password1")) as { session: { userId: string } };
        addFavorite(session.userId, "Magnus");

        renderFavorites();

        expect(screen.getByRole("link", { name: /Magnus/ }).getAttribute("href")).toBe("/players/Magnus");
    });
});
