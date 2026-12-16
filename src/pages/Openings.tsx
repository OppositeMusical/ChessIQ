/**
 * Openings page (Epic 6): /players/:username/openings
 *
 *   OpeningsTable        US-29 most used · US-30 win rates · US-31 White vs Black
 *   MovementHeatmap      US-32
 *   PlayingStyleSection  US-33
 *
 * All three sections share ONE download: the page loads the player's recent games,
 * analyses them once, and passes the same clean list to each section. Everything on
 * the page therefore describes exactly the same games.
 */
import { useMemo, useState } from "react";
import { Alert, Box, Button, CircularProgress, Link as MuiLink, Stack, Typography } from "@mui/material";
import { Link, useParams } from "react-router-dom";
import { useAsync } from "../hooks/useAsync";
import { ANALYSIS_GAMES_LIMIT, fetchGamesForAnalysis } from "../services/openingService";
import { analyseGames } from "../utils/openingStats";
import { OpeningsTable } from "../components/openings/OpeningsTable";
import { MovementHeatmap } from "../components/openings/MovementHeatmap";
import { PlayingStyleSection } from "../components/openings/PlayingStyleSection";
import type { LichessGame } from "../types/comparison";

export function Openings() {
    const { username = "" } = useParams();
    // Part of the key below, so "Try again" makes useAsync load again.
    const [attempt, setAttempt] = useState(0);
    const games = useAsync(`openings|${username}|${attempt}`, () => fetchGamesForAnalysis(username));

    return (
        // No <main> here: AppLayout provides it.
        <Box component="section" sx={{ pb: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom sx={{ overflowWrap: "anywhere" }}>
                {username}'s openings and playing style
            </Typography>
            <MuiLink component={Link} to={`/players/${encodeURIComponent(username)}`}>
                Back to profile
            </MuiLink>

            <Box sx={{ mt: 3 }}>
                {games.status === "error" ? (
                    <Alert
                        severity="error"
                        action={<Button color="inherit" size="small" onClick={() => setAttempt(attempt + 1)}>Try again</Button>}
                    >
                        {games.error}
                    </Alert>
                ) : games.status === "success" ? (
                    <OpeningResults games={games.data} username={username} />
                ) : (
                    <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                        <CircularProgress size={24} aria-hidden="true" />
                        <Typography>Loading up to {ANALYSIS_GAMES_LIMIT} games. This can take a few seconds...</Typography>
                    </Stack>
                )}
            </Box>
        </Box>
    );
}

function OpeningResults({ games, username }: { games: LichessGame[]; username: string }) {
    // Replaying every move is the slow part. useMemo does it again only when the
    // games change, not on every render.
    const sample = useMemo(() => analyseGames(games, username), [games, username]);

    if (sample.games.length === 0) {
        return <Typography color="text.secondary">{username} has no finished standard games to analyse.</Typography>;
    }

    return (
        <Stack spacing={4}>
            {/* Say what the numbers are based on, including anything left out. */}
            <Typography color="text.secondary">
                Based on the {sample.games.length} most recent finished standard games.
                {sample.skipped > 0 && ` Left out as unfinished or variants: ${sample.skipped}.`}
                {sample.unreadable > 0 &&
                    ` Missing from the heatmap and playing style because their moves couldn't be read: ${sample.unreadable}.`}
            </Typography>
            <OpeningsTable games={sample.games} />
            <MovementHeatmap games={sample.games} />
            <PlayingStyleSection games={sample.games} />
        </Stack>
    );
}
