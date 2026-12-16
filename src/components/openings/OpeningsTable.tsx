/**
 * OpeningsTable: the player's most used openings (US-29), their win rate in each
 * (US-30), and that win rate split by White and Black (US-31).
 *
 * It only displays rows; buildOpeningRows() in utils/openingStats.ts calculates them.
 */
import { useState } from "react";
import {
    Box,
    Button,
    LinearProgress,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import { formatPercent } from "../../utils/comparisonStats";
import { buildOpeningRows, resultsAs, winRate } from "../../utils/openingStats";
import type { AnalysedGame, ResultCount } from "../../types/openings";

/** Rows shown before "Show all". Most players have a long tail of one-off openings. */
const INITIAL_ROWS = 10;

export function OpeningsTable({ games }: { games: AnalysedGame[] }) {
    const [showAll, setShowAll] = useState(false);
    const rows = buildOpeningRows(games);
    const visible = showAll ? rows : rows.slice(0, INITIAL_ROWS);

    return (
        <Box component="section" aria-labelledby="openings-heading">
            <Typography id="openings-heading" variant="h6" component="h2" gutterBottom>
                Most used openings
            </Typography>

            {rows.length === 0 ? (
                <Typography color="text.secondary">Lichess has no opening names for these games.</Typography>
            ) : (
                <>
                    {/* On narrow screens the table scrolls sideways inside its own box. */}
                    <TableContainer component={Paper} variant="outlined">
                        <Table size="small" aria-labelledby="openings-heading" sx={{ minWidth: 640 }}>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Opening</TableCell>
                                    <TableCell sx={{ width: "22%" }}>Games</TableCell>
                                    <TableCell>Win rate</TableCell>
                                    <TableCell>As White</TableCell>
                                    <TableCell>As Black</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {/* All games with each color, as a baseline to compare openings with. */}
                                <TableRow sx={{ bgcolor: "action.hover" }}>
                                    <TableCell component="th" scope="row"><strong>All games</strong></TableCell>
                                    <TableCell>{games.length}</TableCell>
                                    <ResultCell count={addResults(resultsAs(games, "white"), resultsAs(games, "black"))} />
                                    <ResultCell count={resultsAs(games, "white")} />
                                    <ResultCell count={resultsAs(games, "black")} />
                                </TableRow>
                                {visible.map((row) => (
                                    <TableRow key={row.name}>
                                        <TableCell component="th" scope="row">{row.name}</TableCell>
                                        <TableCell>
                                            {row.total.games} ({formatPercent(row.share)})
                                            {/* Hidden from screen readers: it repeats the text above.
                                                Bars are relative to the most used opening, so it's full width. */}
                                            <LinearProgress
                                                variant="determinate"
                                                value={(row.total.games / rows[0].total.games) * 100}
                                                aria-hidden="true"
                                                sx={{ mt: 0.5, borderRadius: 1 }}
                                            />
                                        </TableCell>
                                        <ResultCell count={row.total} />
                                        <ResultCell count={row.white} />
                                        <ResultCell count={row.black} />
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    {rows.length > INITIAL_ROWS && (
                        <Button onClick={() => setShowAll(!showAll)} sx={{ mt: 1 }}>
                            {showAll ? "Show fewer" : `Show all ${rows.length} openings`}
                        </Button>
                    )}
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        W-D-L means wins, draws and losses. A name describes what both players did, so the Sicilian
                        Defense "As White" means playing against it. Win rates from only a few games can change quickly.
                    </Typography>
                </>
            )}
        </Box>
    );
}

function addResults(a: ResultCount, b: ResultCount): ResultCount {
    return {
        games: a.games + b.games,
        wins: a.wins + b.wins,
        draws: a.draws + b.draws,
        losses: a.losses + b.losses,
    };
}

/** "60%" with "3-1-1" below it. The counts show how much data is behind the percentage. */
function ResultCell({ count }: { count: ResultCount }) {
    const rate = winRate(count);
    // "—", not "0%": never having played it is different from losing every game.
    if (rate === null) return <TableCell>—</TableCell>;
    return (
        <TableCell>
            <strong>{formatPercent(rate)}</strong>
            <Typography variant="caption" component="div" color="text.secondary">
                {count.wins}-{count.draws}-{count.losses} W-D-L
            </Typography>
        </TableCell>
    );
}
