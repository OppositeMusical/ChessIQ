/**
 * Tests for the navbar's signed-in state and logout (US-36), and for routes
 * that are easiest to check through the whole app (the Epic 6 openings page).
 *
 * These render the real <App /> (every route, the layout and ProtectedRoute)
 * inside BrowserRouter rather than MemoryRouter. BrowserRouter uses jsdom's
 * real window.history, which reproduces how navigation and the route guard
 * interact during logout, and lets us test the browser's Back button.
 */
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import App from "../src/App";
import { AuthProvider } from "../src/context/AuthProvider";
import { getSession, register } from "../src/services/authService";
import { mockLichess } from "./lichessMock";

// Starts the app at `path`, like typing a URL into the address bar.
function renderAppAt(path: string) {
  window.history.replaceState(null, "", path);
  render(
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>,
  );
}

const logInLink = () => screen.queryByRole("link", { name: "Log in" });
const logOutButton = () => screen.queryByRole("button", { name: "Log out" });
// PlaceholderPage renders each page's title as an <h1>.
const pageHeading = (name: string | RegExp) =>
  screen.queryByRole("heading", { level: 1, name });

describe("Navbar account controls", () => {
  it('shows "Log in" and no "Log out" when logged out', () => {
    renderAppAt("/");
    expect(logInLink()).toBeTruthy();
    expect(logOutButton()).toBeNull();
    expect(screen.queryByText(/Signed in as/)).toBeNull();
  });

  it('shows the username and "Log out" when logged in', async () => {
    await register("magnus", "password1");
    renderAppAt("/");

    expect(screen.getByText(/Signed in as/).textContent).toBe(
      "Signed in as magnus",
    );
    expect(logOutButton()).toBeTruthy();
    expect(logInLink()).toBeNull();
  });

  it('shows a "Register" link when logged out that opens the register page', () => {
    renderAppAt("/");
    fireEvent.click(screen.getByRole("link", { name: "Register" }));

    expect(window.location.pathname).toBe("/register");
    expect(pageHeading("Create an account")).toBeTruthy();
  });

  it('hides the "Register" link when logged in', async () => {
    await register("magnus", "password1");
    renderAppAt("/");
    expect(screen.queryByRole("link", { name: "Register" })).toBeNull();
  });

  it("still shows the signed-in state after a refresh (US-37)", async () => {
    await register("magnus", "password1");
    renderAppAt("/players"); // A fresh render = a page reload.
    expect(screen.getByText(/Signed in as/)).toBeTruthy();
  });
});

describe("Logging out (US-36)", () => {
  it('clears the session and shows "Log in" again', async () => {
    await register("magnus", "password1");
    renderAppAt("/players");

    fireEvent.click(logOutButton()!);

    await waitFor(() => expect(logInLink()).toBeTruthy());
    expect(logOutButton()).toBeNull();
    expect(getSession()).toBeNull();
    expect(localStorage.getItem("chessiq:session")).toBeNull();
  });

  it("goes to the home page, not /login, when logging out from a protected page", async () => {
    await register("magnus", "password1");
    renderAppAt("/dashboard");
    expect(pageHeading("Welcome back, magnus")).toBeTruthy();

    fireEvent.click(logOutButton()!);

    await waitFor(() => expect(window.location.pathname).toBe("/"));
    expect(pageHeading("ChessIQ")).toBeTruthy();
    expect(pageHeading("Log in")).toBeNull();
  });

  it("keeps the account so the user can log in again later", async () => {
    await register("magnus", "password1");
    renderAppAt("/");

    fireEvent.click(logOutButton()!);
    await waitFor(() => expect(logInLink()).toBeTruthy());

    expect(localStorage.getItem("chessiq:users")).toContain(
      '"username":"magnus"',
    );
  });

  it("protects pages again after logout", async () => {
    await register("magnus", "password1");
    renderAppAt("/");
    fireEvent.click(logOutButton()!);
    await waitFor(() => expect(logInLink()).toBeTruthy());

    // Click the Dashboard link in the navbar.
    fireEvent.click(screen.getByRole("link", { name: "Dashboard" }));

    await waitFor(() => expect(window.location.pathname).toBe("/login"));
    expect(pageHeading("Log in")).toBeTruthy();
  });

  it("doesn't let the Back button return to the protected page", async () => {
    await register("magnus", "password1");
    // History: /players → /dashboard. Logging out replaces /dashboard with /.
    window.history.replaceState(null, "", "/players");
    window.history.pushState(null, "", "/dashboard");
    render(
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>,
    );

    fireEvent.click(logOutButton()!);
    await waitFor(() => expect(window.location.pathname).toBe("/"));

    window.history.back();

    // Back skips the replaced /dashboard entry and returns to /players.
    await waitFor(() => expect(window.location.pathname).toBe("/players"));
    expect(pageHeading("Player Search")).toBeTruthy();
    expect(pageHeading(/Welcome back/)).toBeNull();
  });
});

describe("Openings route (Epic 6)", () => {
  it("shows the openings page at /players/:username/openings, without logging in", async () => {
    // The page downloads games as soon as it opens; answer with "no games"
    // so the test never contacts the real Lichess.
    mockLichess({ "/api/games/user/magnus": "" });
    renderAppAt("/players/magnus/openings");

    expect(pageHeading("magnus's openings and playing style")).toBeTruthy();
    // Not a protected page: anyone can look up a player, so no redirect to /login.
    expect(pageHeading("Log in")).toBeNull();
    expect(await screen.findByText(/no finished standard games/)).toBeTruthy();
  });
});
