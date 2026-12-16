/**
 * Types for opening and playing-style analytics (Epic 6).
 * Everything is measured from ONE player's side of the board.
 */
import type { ChessCoordinate, ChessMove } from "./ChessBoardTypes";

export type PlayerColor = "white" | "black";
export type Outcome = "win" | "draw" | "loss";

/** One of the player's finished games, reduced to what the analytics need. */
export interface AnalysedGame {
    id: string;
    color: PlayerColor;
    outcome: Outcome;
    opening: string | null;     // The opening family, or null if Lichess gave no name.
    /**
     * Every move by BOTH players, in order (index 0 = White's first move), or null
     * if the moves were missing or couldn't be read. Such a game still counts
     * towards the opening results, but not the heatmap or playing style.
     */
    moves: ChessMove[] | null;
}

/** The finished standard games, plus how many were left out. */
export interface GameSample {
    games: AnalysedGame[];
    skipped: number;     // Aborted or unfinished games, and variants.
    unreadable: number;  // Games in `games` whose moves couldn't be read.
}

/** Results over a set of games. */
export interface ResultCount {
    games: number;
    wins: number;
    draws: number;
    losses: number;
}

/** One row of the openings table (US-29, US-30), split by color (US-31). */
export interface OpeningRow {
    name: string;
    share: number; // 0-1: the part of all games with a named opening.
    total: ResultCount;
    white: ResultCount;
    black: ResultCount;
}

/** How often the player moved a piece to each square (US-32). */
export interface SquareCounts {
    counts: Partial<Record<ChessCoordinate, number>>; // Squares never moved to are missing.
    max: number;   // The busiest square's count, used to scale the colors.
    total: number; // All of the player's moves.
    games: number;
}

/** Capture, castling and game length statistics (US-33). */
export interface PlayingStyle {
    games: number;
    capturesPerGame: number;
    captureShare: number;           // 0-1: the part of the player's moves that are captures.
    castledKingside: number;        // Number of games.
    castledQueenside: number;
    neverCastled: number;
    averageCastlingMove: number | null; // null if the player never castled.
    averageLength: number;          // In full moves (one by each player).
    shortest: number;
    longest: number;
}
