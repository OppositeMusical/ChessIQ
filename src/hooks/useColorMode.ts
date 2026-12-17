/**
 * useColorMode: read or change the light/dark theme (Epic 10, US-60).
 *
 *   const { mode, toggleColorMode } = useColorMode();
 */
import { useContext } from "react";
import { ColorModeContext, type ColorModeContextValue } from "../context/ColorModeContext";

export function useColorMode(): ColorModeContextValue {
    const ctx = useContext(ColorModeContext);
    // Like useAuth: a clear error instead of a confusing null crash elsewhere.
    if (!ctx) {
        throw new Error("useColorMode must be inside <ColorModeProvider>");
    }
    return ctx;
}
