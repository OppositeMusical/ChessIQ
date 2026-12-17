/**
 * GameStatsSection: win rates and favourite openings in each player's recent games (US-44).
 *
 * Downloading games is slow and uses up a lot of Lichess's rate limit, so nothing
 * loads until the user clicks "Load recent games".
 */
import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Chip, CircularProgress, Grid, Paper, Stack, Typography } from "@mui/material";
import { useAsync } from "../../hooks/useAsync";
import { RECENT_GAMES_LIMIT, fetchRecentGamesForBoth } from "../../services/comparisonService";
import { formatPercent, summarizeGames } from "../../utils/comparisonStats";
import type { GameStats } from "../../types/comparison";
import type { LichessUserResponse } from "../../types/player";
import { ErrorState } from "../common/ErrorState";

interface GameStatsSectionProps {
    a: LichessUserResponse;
    b: LichessUserResponse;
}

export function GameStatsSection({ a, b }: GameStatsSectionProps) {
    const [requested, setRequested] = useState(false);
    // The key stays null (nothing loads) until the button is clicked.
    const games = useAsync(requested ? `games|${a.id}|${b.id}` : null, () => fetchRecentGamesForBoth(a.id, b.id));

    let content;
    if (games.status === "idle") {
        content = (
            <>
                <Typography color="text.secondary" sx={{ mb: 1 }}>
                    Compare win rates and favourite openings over each player's last {RECENT_GAMES_LIMIT} games.
                </Typography>
                <Button variant="outlined" onClick={() => setRequested(true)}>
                    Load recent games
                </Button>
            </>
        );
    } else if (games.status === "loading") {
        content = (
            <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                <CircularProgress size={24} aria-hidden="true" />
                <Typography>Loading recent games. This can take a few seconds...</Typography>
            </Stack>
        );
    } else if (games.status === "error") {
        content = <ErrorState message={games.error} onRetry={games.reload} />;
    } else {
        const statsA = summarizeGames(games.data[0], a.id);
        const statsB = summarizeGames(games.data[1], b.id);
        // Openings in both players' top 5 get highlighted.
        const namesB = new Set(statsB.topOpenings.map((opening) => opening.name));
        const shared = new Set(statsA.topOpenings.map((opening) => opening.name).filter((name) => namesB.has(name)));

        content = (
            <>
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <PlayerGameStats username={a.username} stats={statsA} shared={shared} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <PlayerGameStats username={b.username} stats={statsB} shared={shared} />
                    </Grid>
                </Grid>
                {shared.size > 0 && (
                    <Typography variant="caption" color="text.secondary">
                        Highlighted openings are in both players' top 5.
                    </Typography>
                )}
            </>
        );
    }

    return (
        <Box component="section" aria-labelledby="games-heading">
            <Typography id="games-heading" variant="h6" component="h3" gutterBottom>
                Win rates and openings
            </Typography>
            {content}
        </Box>
    );
}

interface PlayerGameStatsProps {
    username: string;
    stats: GameStats;
    shared: Set<string>;
}

/** One player's column: results, then top openings. */
function PlayerGameStats({ username, stats, shared }: PlayerGameStatsProps) {
    return (
        <Paper variant="outlined" sx={{ p: 2, height: "100%" }}>
            <Typography variant="subtitle1" component="h4" sx={{ fontWeight: "bold" }}>
                {username}
            </Typography>

            {stats.sampleSize === 0 || stats.winRate === null ? (
                <Typography color="text.secondary">No finished games to analyse.</Typography>
            ) : (
                <>
                    <Typography variant="caption" color="text.secondary">
                        Based on the last {stats.sampleSize} finished games
                    </Typography>
                    <Typography sx={{ mt: 1 }}>
                        Win rate: <strong>{formatPercent(stats.winRate)}</strong>
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Won {stats.wins} · Drew {stats.draws} · Lost {stats.losses}
                    </Typography>

                    <Typography variant="subtitle2" component="h5" sx={{ mt: 2 }}>
                        Most played openings
                    </Typography>
                    {stats.topOpenings.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">No opening data.</Typography>
                    ) : (
                        <Stack component="ol" spacing={0.5} sx={{ pl: 0, m: 0, listStyle: "none" }}>
                            {stats.topOpenings.map((opening) => (
                                <li key={opening.name}>
                                    <Chip
                                        size="small"
                                        color={shared.has(opening.name) ? "primary" : "default"}
                                        label={`${opening.name}: ${opening.games} (${formatPercent(opening.share)})`}
                                    />
                                </li>
                            ))}
                        </Stack>
                    )}
                </>
            )}

            {/*
              Epic 6: this column only shows the top five openings, so link to the
              player's full openings page (every opening, results by colour, the
              heatmap and playing style). A link rather than embedding that page here,
              because it downloads up to 100 more games per player and would use up
              much more of Lichess's rate limit on every comparison.

              Both columns have a link with the same visible text, so aria-label adds
              the player's name for screen readers. It starts with the visible text,
              so voice-control users can still say "click See full analysis".
            */}
            <Button
                size="small"
                component={RouterLink}
                to={`/players/${encodeURIComponent(username)}/openings`}
                aria-label={`See full analysis for ${username}`}
                sx={{ mt: 2, px: 0 }}
            >
                See full analysis
            </Button>
        </Paper>
    );
}
