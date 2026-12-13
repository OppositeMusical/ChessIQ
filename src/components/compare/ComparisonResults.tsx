/**
 * ComparisonResults: loads both players and shows every comparison section.
 *
 * The Compare page gives this component a `key` made from the two usernames, so
 * React starts it fresh (with fresh state) whenever the players change.
 */
import { Alert, Box, CircularProgress, Link as MuiLink, Stack, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { useAsync } from "../../hooks/useAsync";
import { RatingComparisonTable } from "./RatingComparisonTable";
import { RatingHistorySection } from "./RatingHistorySection";
import { HeadToHeadSection } from "./HeadToHeadSection";
import { GameStatsSection } from "./GameStatsSection";
import { SaveComparisonButton } from "./SaveComparisonButton";
import { fetchComparisonProfiles } from "../../services/comparisonService";
import type { LichessUserResponse } from "../../types/player";

interface ComparisonResultsProps {
    playerA: string;
    playerB: string;
}

export function ComparisonResults({ playerA, playerB }: ComparisonResultsProps) {
    const profiles = useAsync(`${playerA}|${playerB}`, () => fetchComparisonProfiles(playerA, playerB));

    if (profiles.status === "loading" || profiles.status === "idle") {
        return (
            <Stack direction="row" spacing={2} sx={{ alignItems: "center", py: 4 }}>
                <CircularProgress size={24} aria-hidden="true" />
                <Typography>Loading players...</Typography>
            </Stack>
        );
    }

    if (profiles.status === "error") {
        return <Alert severity="error">{profiles.error}</Alert>;
    }

    const [a, b] = profiles.data;
    return (
        <Stack spacing={4}>
            {/* Heading on the left, actions on the right (stacked on phones). */}
            <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{ justifyContent: "space-between", alignItems: { sm: "center" } }}
            >
                <Typography variant="h5" component="h2">
                    <PlayerName user={a} /> vs <PlayerName user={b} />
                </Typography>
                <Stack direction="row" spacing={1}>
                    <SaveComparisonButton playerA={a.username} playerB={b.username} />
                </Stack>
            </Stack>
            <RatingComparisonTable a={a} b={b} />
            <RatingHistorySection a={a} b={b} />
            <HeadToHeadSection a={a} b={b} />
            <GameStatsSection a={a} b={b} />
        </Stack>
    );
}

/** The player's title (GM, IM...) and name, linking to their profile page. */
function PlayerName({ user }: { user: LichessUserResponse }) {
    return (
        <MuiLink component={Link} to={`/players/${user.username}`} underline="hover">
            {user.title && (
                <Box component="span" sx={{ color: "warning.main", mr: 0.5 }}>
                    {user.title}
                </Box>
            )}
            {user.username}
        </MuiLink>
    );
}
