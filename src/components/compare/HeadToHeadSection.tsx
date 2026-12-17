/**
 * HeadToHeadSection: the score from every game the two players have played
 * against each other on Lichess (US-43).
 *
 * Lichess only gives the total score (win = 1, draw = ½), not separate win and
 * draw counts, so it's shown as a score: "12½ – 7½ over 20 games".
 */
import { Box, CircularProgress, LinearProgress, Paper, Stack, Typography } from "@mui/material";
import { useAsync } from "../../hooks/useAsync";
import { fetchCrosstable } from "../../services/comparisonService";
import { formatScore, toHeadToHead } from "../../utils/comparisonStats";
import type { LichessUserResponse } from "../../types/player";
import { ErrorState } from "../common/ErrorState";

interface HeadToHeadSectionProps {
    a: LichessUserResponse;
    b: LichessUserResponse;
}

export function HeadToHeadSection({ a, b }: HeadToHeadSectionProps) {
    const crosstable = useAsync(`crosstable|${a.id}|${b.id}`, () => fetchCrosstable(a.id, b.id));

    let content;
    if (crosstable.status === "loading" || crosstable.status === "idle") {
        content = <CircularProgress size={24} aria-label="Loading head-to-head results" />;
    } else if (crosstable.status === "error") {
        content = <ErrorState message={crosstable.error} onRetry={crosstable.reload} />;
    } else {
        const result = toHeadToHead(crosstable.data, a.id, b.id);

        if (result.games === 0) {
            content = (
                <Typography color="text.secondary">
                    {a.username} and {b.username} haven't played each other on Lichess.
                </Typography>
            );
        } else {
            // Player A's share of the points, as a percentage for the bar.
            const shareA = (result.scoreA / result.games) * 100;
            content = (
                <Paper variant="outlined" sx={{ p: 2 }}>
                    <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "baseline" }}>
                        <Typography variant="h4" component="p">{formatScore(result.scoreA)}</Typography>
                        <Typography color="text.secondary">
                            over {result.games} {result.games === 1 ? "game" : "games"}
                        </Typography>
                        <Typography variant="h4" component="p">{formatScore(result.scoreB)}</Typography>
                    </Stack>
                    <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                        <Typography>{a.username}</Typography>
                        <Typography>{b.username}</Typography>
                    </Stack>
                    <LinearProgress
                        variant="determinate"
                        value={shareA}
                        aria-label={`${a.username}'s share of the points`}
                        sx={{ mt: 1, height: 8, borderRadius: 4 }}
                    />
                    <Typography variant="caption" color="text.secondary">
                        Score counts a win as 1 point and a draw as ½.
                    </Typography>
                </Paper>
            );
        }
    }

    return (
        <Box component="section" aria-labelledby="h2h-heading">
            <Typography id="h2h-heading" variant="h6" component="h3" gutterBottom>
                Head-to-head
            </Typography>
            {content}
        </Box>
    );
}
