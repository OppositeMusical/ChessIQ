/**
 * theme.ts: the app's Material UI theme, in a light and a dark version.
 *
 * ColorModeProvider (context/ColorModeProvider.tsx) builds the theme for the mode
 * the user picked and passes it to <ThemeProvider>, so every MUI component reads
 * its colors, fonts and spacing from here. Change the look of the whole app in this
 * one file instead of styling components one by one.
 *
 * Epic 10 (US-60): MUI picks readable text, background and surface colors for each
 * mode, so components that use theme colors ("text.secondary", "background.paper")
 * switch automatically. Hard-coded colors (e.g. the chessboard's black and white
 * squares) stay the same in both modes, on purpose.
 *
 * Docs: https://mui.com/material-ui/customization/theming/
 *       https://mui.com/material-ui/customization/dark-mode/
 */
import { createTheme, type PaletteMode } from "@mui/material/styles";

export function createAppTheme(mode: PaletteMode) {
  return createTheme({
    palette: {
      mode,
      // Used by contained buttons, links, focused inputs and so on. The dark theme
      // uses a lighter blue: the light theme's blue is too dark to read on a near-
      // black background.
      primary: { main: mode === "dark" ? "#90caf9" : "#1976d2" },
    },
    components: {
      // Keep button labels as typed ("Log in"), not MUI's default ALL CAPS.
      MuiButton: {
        styleOverrides: { root: { textTransform: "none" } },
      },
    },
  });
}
