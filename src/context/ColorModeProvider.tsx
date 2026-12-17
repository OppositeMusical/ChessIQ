/**
 * ColorModeProvider: applies the light or dark theme to the whole app (Epic 10, US-60).
 *
 * Which mode?
 *  1. The user's own choice, if they've clicked the navbar's sun/moon button. It's
 *     saved in localStorage (via storageService, key "chessiq:colorMode"), so it's
 *     still there after a refresh or the next visit. It's saved per browser, not
 *     per account, so it also works when logged out.
 *  2. Otherwise, the device's setting (the prefers-color-scheme media query). If
 *     the user changes their system theme, the app follows it straight away.
 *
 * It also renders MUI's ThemeProvider and CssBaseline, so main.tsx needs just this
 * one wrapper. CssBaseline sets the page background and text color from the theme;
 * enableColorScheme also tells the browser, so scrollbars and form controls match.
 */
import { useCallback, useMemo, useState, type ReactNode } from "react";
import { CssBaseline, ThemeProvider, useMediaQuery, type PaletteMode } from "@mui/material";
import { ColorModeContext, type ColorModeContextValue } from "./ColorModeContext";
import { readJSON, writeJSON } from "../services/storageService";
import { createAppTheme } from "../theme";

const STORAGE_KEY = "colorMode";

/** The saved choice, or null if the user hasn't picked one (or the value is invalid). */
function readSavedMode(): PaletteMode | null {
    const saved = readJSON<unknown>(STORAGE_KEY, null);
    return saved === "light" || saved === "dark" ? saved : null;
}

export function ColorModeProvider({ children }: { children: ReactNode }) {
    // false where matchMedia doesn't exist (e.g. tests), so the default is light.
    // noSsr reads the setting on the very first render; without it, MUI answers
    // false first, so dark-mode users would see a flash of the light theme.
    const systemPrefersDark = useMediaQuery("(prefers-color-scheme: dark)", { noSsr: true });
    const [savedMode, setSavedMode] = useState<PaletteMode | null>(readSavedMode);

    const mode: PaletteMode = savedMode ?? (systemPrefersDark ? "dark" : "light");

    const toggleColorMode = useCallback(() => {
        const next: PaletteMode = mode === "dark" ? "light" : "dark";
        writeJSON(STORAGE_KEY, next);
        setSavedMode(next);
    }, [mode]);

    // Building a theme is fairly expensive, so only rebuild it when the mode changes.
    const theme = useMemo(() => createAppTheme(mode), [mode]);
    const value = useMemo<ColorModeContextValue>(() => ({ mode, toggleColorMode }), [mode, toggleColorMode]);

    return (
        <ColorModeContext.Provider value={value}>
            <ThemeProvider theme={theme}>
                <CssBaseline enableColorScheme />
                {children}
            </ThemeProvider>
        </ColorModeContext.Provider>
    );
}
