/**
 * MovementHeatmap: a chessboard colored by how often the player moves a piece to
 * each square (US-32). Darker = more often.
 *
 * White and Black can be viewed separately, because a player's usual squares are
 * very different with each color, and adding them together hides both patterns.
 */
import { useState } from "react";
import { Box, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { formatPercent } from "../../utils/comparisonStats";
import { countSquares, topSquares } from "../../utils/openingStats";
import type { ChessColumnId, ChessCoordinate, ChessRowId } from "../../types/ChessBoardTypes";
import type { AnalysedGame, PlayerColor } from "../../types/openings";

const FILES: ChessColumnId[] = ["A", "B", "C", "D", "E", "F", "G", "H"];
// Top to bottom, as seen from White's side of the board.
const RANKS: ChessRowId[] = ["8", "7", "6", "5", "4", "3", "2", "1"];

/**
 * One blue, from very light (0) to dark (the busiest square). A single hue reads as
 * "less → more", and differences in lightness also work for color-blind users.
 */
function heatStyle(intensity: number): { backgroundColor: string; color: string } {
    const lightness = 96 - intensity * 66; // 96% → 30%
    return {
        backgroundColor: `hsl(210, 80%, ${lightness}%)`,
        color: lightness < 48 ? "#fff" : "#111", // Keeps the number readable.
    };
}

export function MovementHeatmap({ games }: { games: AnalysedGame[] }) {
    const [side, setSide] = useState<PlayerColor | "both">("both");
    const squares = countSquares(side === "both" ? games : games.filter((game) => game.color === side));
    const busiest = topSquares(squares, 5);

    return (
        <Box component="section" aria-labelledby="heatmap-heading">
            <Typography id="heatmap-heading" variant="h6" component="h2" gutterBottom>
                Where the pieces go
            </Typography>
            <ToggleButtonGroup
                exclusive
                size="small"
                value={side}
                // MUI sends null when the selected button is clicked again; keep the selection.
                onChange={(_, next: PlayerColor | "both" | null) => next && setSide(next)}
                aria-label="Games to include in the heatmap"
                sx={{ mb: 2 }}
            >
                <ToggleButton value="both">All games</ToggleButton>
                <ToggleButton value="white">As White</ToggleButton>
                <ToggleButton value="black">As Black</ToggleButton>
            </ToggleButtonGroup>

            {squares.total === 0 ? (
                <Typography color="text.secondary">No moves to show for these games.</Typography>
            ) : (
                <>
                    {/* role="img" makes screen readers read one summary instead of 64
                        numbers. The "Busiest squares" text below gives the detail. */}
                    <Box
                        role="img"
                        aria-label={`Heatmap of ${squares.total} moves in ${squares.games} games. Busiest square: ${busiest[0].square.toLowerCase()}.`}
                        sx={{
                            display: "grid",
                            // One narrow column for the rank numbers, then 8 equal squares.
                            gridTemplateColumns: "1.25rem repeat(8, minmax(0, 1fr))",
                            gap: "2px",
                            width: "100%",
                            maxWidth: 480,
                        }}
                    >
                        {RANKS.map((rank) => [
                            <BoardLabel key={rank}>{rank}</BoardLabel>,
                            ...FILES.map((file) => {
                                const square: ChessCoordinate = `${file}${rank}`;
                                const count = squares.counts[square] ?? 0;
                                return (
                                    <Box
                                        key={square}
                                        data-square={square}
                                        title={`${square.toLowerCase()}: ${count} moves (${formatPercent(count / squares.total)})`}
                                        sx={{
                                            aspectRatio: "1",
                                            display: "grid",
                                            placeItems: "center",
                                            fontSize: { xs: 11, sm: 14 },
                                        }}
                                        // `style` instead of `sx`: sx would create a new CSS
                                        // class for every shade.
                                        style={heatStyle(count / squares.max)}
                                    >
                                        {count}
                                    </Box>
                                );
                            }),
                        ])}
                        <span />
                        {FILES.map((file) => (
                            <BoardLabel key={file}>{file.toLowerCase()}</BoardLabel>
                        ))}
                    </Box>

                    <Typography sx={{ mt: 1 }}>
                        Busiest squares: {busiest.map(({ square, count }) => `${square.toLowerCase()} (${count})`).join(", ")}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Each number is how many times the player moved a piece to that square, over {squares.games}{" "}
                        {squares.games === 1 ? "game" : "games"}. Castling counts as one move, to the king's new square.
                    </Typography>
                </>
            )}
        </Box>
    );
}

/** A rank number or file letter on the edge of the board. */
function BoardLabel({ children }: { children: string }) {
    return (
        <Typography variant="caption" color="text.secondary" sx={{ display: "grid", placeItems: "center" }}>
            {children}
        </Typography>
    );
}
