/**
 * Tests for the light/dark theme (Epic 10, US-60).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useTheme } from "@mui/material/styles";
import { ColorModeProvider } from "../src/context/ColorModeProvider";
import { useColorMode } from "../src/hooks/useColorMode";
import { readJSON, writeJSON } from "../src/services/storageService";

// Shows the theme MUI is actually using, and the toggle.
function Probe() {
    const theme = useTheme();
    const { toggleColorMode } = useColorMode();
    return (
        <>
            <p data-testid="mode">{theme.palette.mode}</p>
            <button onClick={toggleColorMode}>Toggle</button>
        </>
    );
}

function renderProbe() {
    render(
        <ColorModeProvider>
            <Probe />
        </ColorModeProvider>,
    );
}

const mode = () => screen.getByTestId("mode").textContent;

// Pretends the device is set to dark mode (jsdom has no matchMedia of its own).
function preferDarkSystemTheme() {
    vi.stubGlobal("matchMedia", (query: string) => ({
        matches: query === "(prefers-color-scheme: dark)",
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        onchange: null,
        dispatchEvent: () => false,
    }));
}

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe("ColorModeProvider", () => {
    it("starts light when there's no saved choice and no dark system setting", () => {
        renderProbe();
        expect(mode()).toBe("light");
    });

    it("follows the device's dark setting when the user hasn't chosen", () => {
        preferDarkSystemTheme();
        renderProbe();
        expect(mode()).toBe("dark");
    });

    it("switches theme and remembers the choice", () => {
        renderProbe();
        fireEvent.click(screen.getByRole("button", { name: "Toggle" }));

        expect(mode()).toBe("dark");
        expect(readJSON("colorMode", null)).toBe("dark");

        fireEvent.click(screen.getByRole("button", { name: "Toggle" }));
        expect(mode()).toBe("light");
        expect(readJSON("colorMode", null)).toBe("light");
    });

    it("uses the saved choice after a refresh, even over the device setting", () => {
        preferDarkSystemTheme();
        writeJSON("colorMode", "light");
        renderProbe();
        expect(mode()).toBe("light");
    });

    it("ignores a saved value that isn't light or dark", () => {
        writeJSON("colorMode", "purple");
        renderProbe();
        expect(mode()).toBe("light");
    });

    it("explains a missing provider", () => {
        // React logs the thrown error; keep the test output clean.
        vi.spyOn(console, "error").mockImplementation(() => {});
        expect(() => render(<Probe />)).toThrow("useColorMode must be inside <ColorModeProvider>");
    });
});
