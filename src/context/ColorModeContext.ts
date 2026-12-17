/**
 * ColorModeContext: shares the light/dark theme choice with any component (Epic 10, US-60).
 *
 * ColorModeProvider (ColorModeProvider.tsx) puts the value in, and components read
 * it with the useColorMode() hook (hooks/useColorMode.ts). The navbar's sun/moon
 * button is the only place that changes it today.
 *
 * Same layout as AuthContext: the context lives in its own .ts file because the
 * lint rule `react/only-export-components` warns when a .tsx file exports both a
 * component and something else.
 */
import { createContext } from "react";
import type { PaletteMode } from "@mui/material";

/** Everything useColorMode() gives a component. */
export interface ColorModeContextValue {
    mode: PaletteMode;            // "light" or "dark": the theme in use right now.
    toggleColorMode: () => void;  // Switches to the other mode and remembers the choice.
}

// null means "no ColorModeProvider above this component"; useColorMode() throws then.
export const ColorModeContext = createContext<ColorModeContextValue | null>(null);
