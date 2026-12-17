/**
 * Home: the page at "/" (Epic 10, US-58 and US-59).
 *
 * It used to be a placeholder that said "Coming soon." even though every feature
 * existed, so new users had nothing to tell them where to start. It now says what
 * ChessIQ does and links to each main area, in the same order as the navbar.
 */
import { Box, Card, CardActionArea, CardContent, Grid, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

// Same pages, same order as the navbar (AppLayout's NAV_LINKS), so the two agree.
const FEATURES = [
    { to: "/players", title: "Players", text: "Look up any Lichess player's ratings, records and recent games." },
    { to: "/leaderboards", title: "Leaderboards", text: "See the top 10 players in every game mode." },
    { to: "/compare", title: "Compare", text: "Put two players side by side: ratings, head-to-head and openings." },
    { to: "/dashboard", title: "Dashboard", text: "Follow favourite players, bookmark games and set rating goals." },
];

export function Home() {
    return (
        <Box component="section" sx={{ py: 3 }}>
            <Typography variant="h3" component="h1" gutterBottom>
                ChessIQ
            </Typography>
            <Typography variant="h6" component="p" color="text.secondary" sx={{ mb: 4 }}>
                Chess statistics and analysis for any player on Lichess.
            </Typography>

            {/* One card a row on phones, two on tablets, four on desktop (US-54). */}
            <Grid container spacing={2}>
                {FEATURES.map(({ to, title, text }) => (
                    <Grid key={to} size={{ xs: 12, sm: 6, md: 3 }}>
                        <Card variant="outlined" sx={{ height: "100%" }}>
                            {/* The whole card is one link; its name is the heading. */}
                            <CardActionArea component={RouterLink} to={to} sx={{ height: "100%" }}>
                                <CardContent>
                                    <Typography variant="h6" component="h2" gutterBottom>
                                        {title}
                                    </Typography>
                                    <Typography color="text.secondary">{text}</Typography>
                                </CardContent>
                            </CardActionArea>
                        </Card>
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
}
