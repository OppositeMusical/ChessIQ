import { Box, Typography } from "@mui/material";
import { PlayerSearchForm } from "../components/players/PlayerSearchForm";

/**
 * Players: the player search page (/players). PlayerProfile also shows it after a
 * failed lookup, so the user can search again.
 *
 * Epic 10 (US-59): this used to render its own <main> with inline styles. AppLayout
 * already wraps every page in the page's single <main>, so this was a second one
 * (screen readers announce both), and its plain HTML heading didn't match the other
 * pages. It's now a <section> with MUI's typography, like the rest of the app.
 */
export function Players() {
  return (
    <Box component="section" sx={{ maxWidth: 640, mx: "auto", my: 4, textAlign: "center" }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Player Search
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Look up any public Lichess player to view ratings, records, and status.
      </Typography>
      <PlayerSearchForm />
    </Box>
  );
}
