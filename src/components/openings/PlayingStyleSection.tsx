/**
 * PlayingStyleSection: capture, castling and game length statistics (US-33).
 * The numbers come from summarizeStyle() in utils/openingStats.ts.
 */
import { Box, Grid, Paper, Typography } from "@mui/material";
import { formatPercent } from "../../utils/comparisonStats";
import { summarizeStyle } from "../../utils/openingStats";
import type { AnalysedGame } from "../../types/openings";

export function PlayingStyleSection({ games }: { games: AnalysedGame[] }) {
    const style = summarizeStyle(games);

    return (
        <Box component="section" aria-labelledby="style-heading">
            <Typography id="style-heading" variant="h6" component="h2" gutterBottom>
                Playing style
            </Typography>
            {style === null ? (
                <Typography color="text.secondary">No moves to analyse for these games.</Typography>
            ) : (
                <Grid container spacing={2}>
                    <StyleCard
                        title="Captures"
                        value={`${style.capturesPerGame.toFixed(1)} per game`}
                        details={[`${formatPercent(style.captureShare)} of the player's moves take a piece`]}
                    />
                    <StyleCard
                        title="Castling"
                        value={`${formatPercent(1 - style.neverCastled / style.games)} of games`}
                        details={[
                            `Kingside ${style.castledKingside} · Queenside ${style.castledQueenside} · Never ${style.neverCastled}`,
                            // Left out when the player never castled: there's no average to show.
                            style.averageCastlingMove !== null && `On move ${Math.round(style.averageCastlingMove)} on average`,
                        ]}
                    />
                    <StyleCard
                        title="Game length"
                        value={`${Math.round(style.averageLength)} moves on average`}
                        details={[`Shortest ${style.shortest} · Longest ${style.longest}`]}
                    />
                </Grid>
            )}
        </Box>
    );
}

interface StyleCardProps {
    title: string;
    value: string;
    details: (string | false)[];
}

function StyleCard({ title, value, details }: StyleCardProps) {
    return (
        <Grid size={{ xs: 12, sm: 4 }}>
            <Paper variant="outlined" sx={{ p: 2, height: "100%" }}>
                <Typography variant="body2" component="h3" color="text.secondary">{title}</Typography>
                <Typography variant="h6" component="p">{value}</Typography>
                {details.map((detail) => detail && (
                    <Typography key={detail} variant="body2" color="text.secondary">{detail}</Typography>
                ))}
            </Paper>
        </Grid>
    );
}
