/**
 * openingStats: pure functions that turn a player's games into opening and
 * playing-style numbers (Epic 6). No React and no network, so they're easy to test.
 *
 * It works in two steps:
 *   1. analyseGames() cleans the downloaded games ONCE: it drops games that can't be
 *      counted and replays the moves.
 *   2. The other functions each count something different over that clean list.
 * Replaying moves is the slow part, so doing it once keeps the page's filters instant.
 */
import { ChessMoves, type ChessMove } from "../types/ChessBoardTypes";
import type { LichessGame } from "../types/comparison";
import type {
    AnalysedGame,
    GameSample,
    OpeningRow,
    Outcome,
    PlayerColor,
    PlayingStyle,
    ResultCount,
    SquareCounts,
} from "../types/openings";
import { UNFINISHED_STATUSES, openingFamily, playerColor } from "./comparisonStats";

/**
 * Turns "e4 e5 Nf3" into detailed moves, or null if that isn't possible.
 *
 * Notation such as "Nf3" names only the destination, so ChessMoves (the game
 * viewer's parser) replays the game on a board to work out each move. It throws on
 * a move it can't follow; one bad game shouldn't break the whole page.
 */
function readMoves(moves: string | undefined): ChessMove[] | null {
    if (!moves) return null;
    try {
        return new ChessMoves(moves).moves;
    } catch {
        return null;
    }
}

/** Step 1: keeps the finished standard games and reads them from the player's side. */
export function analyseGames(games: LichessGame[], userId: string): GameSample {
    const analysed: AnalysedGame[] = [];

    for (const game of games) {
        const color = playerColor(game, userId);
        // "fromPosition" games and variants don't begin from the normal starting
        // position, so their openings and moves can't be compared with the rest.
        if (!color || game.variant !== "standard" || UNFINISHED_STATUSES.has(game.status)) continue;

        // No winner in a finished game means a draw.
        const outcome: Outcome = !game.winner ? "draw" : game.winner === color ? "win" : "loss";
        analysed.push({
            id: game.id,
            color,
            outcome,
            opening: game.opening ? openingFamily(game.opening.name) : null,
            moves: readMoves(game.moves),
        });
    }

    return {
        games: analysed,
        skipped: games.length - analysed.length,
        unreadable: analysed.filter((game) => game.moves === null).length,
    };
}

const noResults = (): ResultCount => ({ games: 0, wins: 0, draws: 0, losses: 0 });

function addResult(count: ResultCount, outcome: Outcome): void {
    count.games++;
    if (outcome === "win") count.wins++;
    else if (outcome === "draw") count.draws++;
    else count.losses++;
}

/**
 * One row per opening family, most played first (US-29). Each row holds the overall
 * results (US-30) and the results with each color (US-31), so a single pass over the
 * games feeds all three stories. Games with no opening name are left out.
 */
export function buildOpeningRows(games: AnalysedGame[]): OpeningRow[] {
    const rows = new Map<string, Omit<OpeningRow, "share">>();
    let named = 0;

    for (const { opening, color, outcome } of games) {
        if (opening === null) continue;
        named++;

        let row = rows.get(opening);
        if (!row) {
            row = { name: opening, total: noResults(), white: noResults(), black: noResults() };
            rows.set(opening, row);
        }
        addResult(row.total, outcome);
        addResult(row[color], outcome); // row.white or row.black
    }

    return [...rows.values()]
        .map((row) => ({ ...row, share: row.total.games / named }))
        // Ties go in alphabetical order, so the table's order is always the same.
        .sort((a, b) => b.total.games - a.total.games || a.name.localeCompare(b.name));
}

/** Wins ÷ games (0-1), or null with no games. A draw counts as a game, but not a win. */
export function winRate(count: ResultCount): number | null {
    return count.games === 0 ? null : count.wins / count.games;
}

/** Adds up the results of every game played with one color (US-31). */
export function resultsAs(games: AnalysedGame[], color: PlayerColor): ResultCount {
    const count = noResults();
    for (const game of games) {
        if (game.color === color) addResult(count, game.outcome);
    }
    return count;
}

/**
 * Only this player's moves. `moves` alternates White, Black, White, Black..., so
 * White's are at the even positions (0, 2, 4) and Black's at the odd ones (1, 3, 5).
 */
function ownMoves(moves: ChessMove[], color: PlayerColor): ChessMove[] {
    const offset = color === "white" ? 0 : 1;
    return moves.filter((_, index) => index % 2 === offset);
}

/**
 * Counts how often the player moved a piece TO each square (US-32).
 * Castling counts once, for the king's square, because it's a single move.
 */
export function countSquares(games: AnalysedGame[]): SquareCounts {
    const counts: SquareCounts["counts"] = {};
    let max = 0;
    let total = 0;
    let gamesCounted = 0;

    for (const { moves, color } of games) {
        if (!moves) continue;
        gamesCounted++;
        for (const { to } of ownMoves(moves, color)) {
            const count = (counts[to] ?? 0) + 1;
            counts[to] = count;
            max = Math.max(max, count);
            total++;
        }
    }
    return { counts, max, total, games: gamesCounted };
}

/** The busiest squares, e.g. [{ square: "F3", count: 80 }]. Ties are alphabetical. */
export function topSquares({ counts }: SquareCounts, limit: number): { square: string; count: number }[] {
    return Object.entries(counts)
        .map(([square, count]) => ({ square, count }))
        .sort((a, b) => b.count - a.count || a.square.localeCompare(b.square))
        .slice(0, limit);
}

/**
 * Capture, castling and game length statistics (US-33), or null if there are no
 * games with readable moves. Captures and castling count only the player's own moves.
 */
export function summarizeStyle(games: AnalysedGame[]): PlayingStyle | null {
    let captures = 0;
    let ownTotal = 0;
    let kingside = 0;
    let queenside = 0;
    const castlingMoves: number[] = [];
    const lengths: number[] = [];

    for (const { moves, color } of games) {
        if (!moves) continue;
        const own = ownMoves(moves, color);
        ownTotal += own.length;
        captures += own.filter((move) => move.capture).length;

        const castledAt = own.findIndex((move) => move.castle);
        if (castledAt !== -1) {
            // The player's first move has index 0, so index 4 is their move number 5.
            castlingMoves.push(castledAt + 1);
            if (own[castledAt].castle === "K") kingside++;
            else queenside++;
        }

        // Chess counts a move by each side as one full move. Rounding up counts a
        // final move by White that Black never answered.
        lengths.push(Math.ceil(moves.length / 2));
    }

    if (lengths.length === 0) return null;
    const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

    return {
        games: lengths.length,
        capturesPerGame: captures / lengths.length,
        // A player can have no moves at all, e.g. Black when White resigns at once.
        captureShare: ownTotal === 0 ? 0 : captures / ownTotal,
        castledKingside: kingside,
        castledQueenside: queenside,
        neverCastled: lengths.length - kingside - queenside,
        averageCastlingMove: castlingMoves.length === 0 ? null : average(castlingMoves),
        averageLength: average(lengths),
        shortest: Math.min(...lengths),
        longest: Math.max(...lengths),
    };
}
