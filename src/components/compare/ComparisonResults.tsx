/**
 * ComparisonResults: loads both players and shows every comparison section.
 *
 * The Compare page gives this component a `key` made from the two usernames, so
 * React starts it fresh (with fresh state) whenever the players change.
 */
import { useState } from "react";
import { Box, CircularProgress, Link as MuiLink, Stack, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { useAsync } from "../../hooks/useAsync";
import { RatingComparisonTable } from "./RatingComparisonTable";
import { RatingHistorySection } from "./RatingHistorySection";
import { HeadToHeadSection } from "./HeadToHeadSection";
import { GameStatsSection } from "./GameStatsSection";
import { SaveComparisonButton } from "./SaveComparisonButton";
import { ShareComparisonActions } from "./ShareComparisonActions";
import { fetchComparisonProfiles } from "../../services/comparisonService";
import type { LichessUserResponse } from "../../types/player";
import { ErrorState } from "../common/ErrorState";

interface ComparisonResultsProps {
    playerA: string;
    playerB: string;
}

export function ComparisonResults({ playerA, playerB }: ComparisonResultsProps) {
    const profiles = useAsync(`${playerA}|${playerB}`, () => fetchComparisonProfiles(playerA, playerB));
    // Today's date for printed reports (US-46). Worked out once, in useState, because
    // React expects rendering to give the same result every time it runs.
    const [generatedOn] = useState(() => new Date().toLocaleDateString());

    if (profiles.status === "loading" || profiles.status === "idle") {
        return (
            <Stack direction="row" spacing={2} sx={{ alignItems: "center", py: 4 }}>
                <CircularProgress size={24} aria-hidden="true" />
                <Typography>Loading players...</Typography>
            </Stack>
        );
    }

    if (profiles.status === "error") {
        return <ErrorState message={profiles.error} onRetry={profiles.reload} />;
    }

    const [a, b] = profiles.data;
    return (
        <Stack spacing={4}>
            {/* Only appears on paper: says what the printout is and when it was made. */}
            <Typography color="text.secondary" sx={{ display: "none", displayPrint: "block" }}>
                ChessIQ player comparison, generated {generatedOn}
            </Typography>

            {/* Heading on the left, actions on the right (stacked on phones). */}
            <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{ justifyContent: "space-between", alignItems: { sm: "center" } }}
            >
                <Typography variant="h5" component="h2">
                    <PlayerName user={a} /> vs <PlayerName user={b} />
                </Typography>
                {/* useFlexGap + flexWrap lets the buttons wrap onto a second line on phones.
                    displayPrint: "none" hides them when printing. */}
                <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap", displayPrint: "none" }}>
                    <SaveComparisonButton playerA={a.username} playerB={b.username} />
                    <ShareComparisonActions />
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
