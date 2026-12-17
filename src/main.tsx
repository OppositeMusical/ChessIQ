/**
 * main.tsx: the app's entry point. index.html loads this file, and it renders
 * React into the <div id="root"> on that page.
 *
 * The wrappers, from outside in:
 *   StrictMode    Development-only checks. It deliberately renders components
 *                 twice to expose bugs; it does nothing in production builds.
 *   BrowserRouter Enables routing: links, useNavigate, useLocation and so on.
 *   AuthProvider  Shares login state. It goes INSIDE the router so it could use
 *                 router hooks (e.g. navigate on logout) if needed later.
 *   ColorModeProvider  Light or dark theme (Epic 10, US-60). It renders MUI's
 *                 ThemeProvider (gives every component the theme from theme.ts)
 *                 and CssBaseline (MUI's CSS reset: consistent margins, fonts
 *                 and background across browsers).
 *   App           The route table (App.tsx).
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider";
import { ColorModeProvider } from "./context/ColorModeProvider";
import App from "./App.tsx";

// The `!` tells TypeScript "this element definitely exists" (it's in index.html),
// because getElementById's return type includes null.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ColorModeProvider>
          <App />
        </ColorModeProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
