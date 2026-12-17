/**
 * RatingHistorySection: loads both rating histories and shows them on one chart (US-42).
 */
import { useState } from "react";
import { Box, CircularProgress, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { useAsync } from "../../hooks/useAsync";
import { fetchRatingHistories } from "../../services/comparisonService";
import { formatMode, latestRatings, mergeRatingHistories, sharedSeriesNames } from "../../utils/comparisonStats";
import { RatingHistoryChart } from "../charts/RatingHistoryChart";
import type { LichessUserResponse } from "../../types/player";
import type { RatingHistorySeries } from "../../types/comparison";
import { ErrorState } from "../common/ErrorState";

interface RatingHistorySectionProps {
    a: LichessUserResponse;
    b: LichessUserResponse;
}

export function RatingHistorySection({ a, b }: RatingHistorySectionProps) {
    const histories = useAsync(`history|${a.id}|${b.id}`, () => fetchRatingHistories(a.id, b.id));
    // The mode the user picked, or null to use the default.
    const [selected, setSelected] = useState<string | null>(null);

    let content;
    if (histories.status === "loading" || histories.status === "idle") {
        content = <CircularProgress size={24} aria-label="Loading rating history" />;
    } else if (histories.status === "error") {
        content = <ErrorState message={histories.error} onRetry={histories.reload} />;
    } else {
        const [historyA, historyB] = histories.data;
        const names = sharedSeriesNames(historyA, historyB);

        // Lichess sometimes sends no history at all for an account, even one with
        // many rated games. Name the player instead of blaming the modes.
        const missing = [
            ...(hasHistory(historyA) ? [] : [a.username]),
            ...(hasHistory(historyB) ? [] : [b.username]),
        ];

        if (missing.length > 0) {
            content = (
                <Typography color="text.secondary">
                    Lichess has no rating history for {missing.join(" or ")}, so there's nothing to chart.
                </Typography>
            );
        } else if (names.length === 0) {
            content = (
                <Typography color="text.secondary">
                    These players don't have rating history in any of the same game modes.
                </Typography>
            );
        } else {
            // Use the picked mode if it's available, else blitz, else the first shared mode.
            // (Lichess names the series like the modes: "blitz", "ultraBullet"...)
            const mode = selected && names.includes(selected) ? selected : names.includes("blitz") ? "blitz" : names[0];
            const points = mergeRatingHistories(historyA, historyB, mode);
            const latest = latestRatings(points);

            content = (
                <>
                    <ToggleButtonGroup
                        value={mode}
                        exclusive
                        size="small"
                        // value is null when the user clicks the selected button again; keep it selected.
                        onChange={(_event, value: string | null) => value && setSelected(value)}
                        aria-label="Game mode"
                        sx={{ flexWrap: "wrap", mb: 1 }}
                    >
                        {names.map((name) => (
                            <ToggleButton key={name} value={name}>
                                {formatMode(name)}
                            </ToggleButton>
                        ))}
                    </ToggleButtonGroup>

                    <RatingHistoryChart points={points} nameA={a.username} nameB={b.username} />

                    {/* A text summary, because screen readers can't read the chart. */}
                    <Typography variant="body2" color="text.secondary">
                        Latest {formatMode(mode)} ratings: {a.username} {latest.a ?? "—"}, {b.username} {latest.b ?? "—"}.
                    </Typography>
                </>
            );
        }
    }

    return (
        <Box component="section" aria-labelledby="history-heading">
            <Typography id="history-heading" variant="h6" component="h3" gutterBottom>
                Rating history
            </Typography>
            {content}
        </Box>
    );
}

/** True if the player has at least one rating point in any mode. */
function hasHistory(series: RatingHistorySeries[]): boolean {
    return series.some((s) => s.points.length > 0);
}
