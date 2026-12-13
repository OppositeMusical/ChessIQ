/**
 * theme.ts: the app's Material UI theme.
 *
 * main.tsx passes this to <ThemeProvider>, so every MUI component reads its colors,
 * fonts and spacing from here. Change the look of the whole app in this one file
 * instead of styling components one by one.
 *
 * Docs: https://mui.com/material-ui/customization/theming/
 */
import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    // Used by contained buttons, links, focused inputs and so on.
    primary: { main: "#1976d2" },
  },
  components: {
    // Keep button labels as typed ("Log in"), not MUI's default ALL CAPS.
    MuiButton: {
      styleOverrides: { root: { textTransform: "none" } },
    },
  },
});
