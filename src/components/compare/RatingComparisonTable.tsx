/**
 * RatingComparisonTable: both players' ratings in every game mode, side by side (US-41).
 */
import {
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import { buildRatingRows, formatDiff, formatMode, formatRating } from "../../utils/comparisonStats";
import type { LichessUserResponse } from "../../types/player";

interface RatingComparisonTableProps {
    a: LichessUserResponse;
    b: LichessUserResponse;
}

export function RatingComparisonTable({ a, b }: RatingComparisonTableProps) {
    const rows = buildRatingRows(a, b);

    return (
        <section aria-labelledby="ratings-heading">
            <Typography id="ratings-heading" variant="h6" component="h3" gutterBottom>
                Ratings
            </Typography>

            {rows.length === 0 ? (
                <Typography color="text.secondary">Neither player has a rating yet.</Typography>
            ) : (
                <>
                    {/* TableContainer scrolls sideways on narrow screens instead of overflowing. */}
                    <TableContainer component={Paper} variant="outlined">
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell component="th" scope="col">Mode</TableCell>
                                    <TableCell component="th" scope="col" align="right">{a.username}</TableCell>
                                    <TableCell component="th" scope="col" align="right">{b.username}</TableCell>
                                    <TableCell component="th" scope="col" align="right">Difference</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {rows.map((row) => (
                                    <TableRow key={row.mode}>
                                        <TableCell component="th" scope="row">{formatMode(row.mode)}</TableCell>
                                        {/* The higher rating is bold. The Difference column says the
                                            same thing in text, so it isn't shown by styling alone. */}
                                        <TableCell align="right" sx={{ fontWeight: row.diff !== null && row.diff > 0 ? "bold" : undefined }}>
                                            {formatRating(row.a)}
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontWeight: row.diff !== null && row.diff < 0 ? "bold" : undefined }}>
                                            {formatRating(row.b)}
                                        </TableCell>
                                        <TableCell align="right">{formatDiff(row.diff)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <Typography variant="caption" color="text.secondary">
                        Difference = {a.username} minus {b.username}. "?" marks a provisional rating
                        (too few games to be reliable). "—" means no games in that mode.
                    </Typography>
                </>
            )}
        </section>
    );
}
