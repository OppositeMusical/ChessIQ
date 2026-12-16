// Lets TypeScript recognize the `test` block below (it comes from Vitest, not Vite).
/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Configuration for Vite (dev server and build) and for Vitest (tests).
// Vitest reuses this file, so tests compile TSX exactly the way the app does.
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
  plugins: [react()],
  test: {
    // Run tests in jsdom, a simulated browser, so `document`, `localStorage`
    // and rendering React components work without a real browser.
    environment: "jsdom",
    // Runs before every test file (shared cleanup between tests).
    setupFiles: ["./tests/setup.ts"],
  },
});
