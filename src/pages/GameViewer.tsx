import { useState } from "react";
import { useParams } from "react-router-dom";
import ChessBoardComponent from "../components/chess/ChessBoardComponent";
import { ChessBoard, ChessMoves } from "../types/ChessBoardTypes";
import ChessMovesNavigator from "../components/chess/ChessMovesNavigator";
import { Box, Stack, Typography } from "@mui/material";
import type { LichessGame } from "../types/comparison";
import { useAsync } from "../hooks/useAsync";
import { fetchGame } from "../services/gameService";
import { LoadingState } from "../components/common/LoadingState";
import { ErrorState } from "../components/common/ErrorState";

type GameState = {
  currentMove: number,
  board: ChessBoard,
  moves: ChessMoves,
  flipped: boolean
};

/**
 * GameViewer: replays one game move by move (/games/:gameId).
 *
 * Epic 10: the page used to show nothing at all while the game downloaded, or if
 * the download failed. It now shows a loading message (US-55), and an error that
 * explains what went wrong with a "Try again" button (US-56, US-57).
 */
function GameViewer() {
  const { gameId = "" } = useParams();
  // Keyed by the game id, so following a link to another game loads that game.
  const game = useAsync(`game|${gameId}`, () => fetchGame(gameId));

  if (game.status === "error") {
    return <ErrorState message={game.error} onRetry={game.reload} />;
  }
  if (game.status !== "success") {
    return <LoadingState message="Loading game..." />;
  }
  // key: a different game starts again from move 0 on a fresh board.
  return <GameReplay key={gameId} game={game.data} />;
}

/** The heading, board and move controls for a downloaded game. */
function GameReplay({ game }: { game: LichessGame }) {
  // The board is built once from the game's moves. The navigator then changes it.
  const [gameState, setGameState] = useState<GameState>(() => ({
    currentMove: 0,
    board: new ChessBoard,
    moves: new ChessMoves(game.moves),
    flipped: false
  }));

  const whiteUsername = game.players.white.user?.name ?? "Unknown user";
  const blackUsername = game.players.black.user?.name ?? "Unknown user";

  return (
    <Stack spacing={2} sx={{ alignItems: { xs: "center", md: "flex-start" } }}>
      {/* The page's <h1>, styled smaller so long names fit on a phone (US-54). */}
      <Typography
        variant="h4"
        component="h1"
        color="primary"
        sx={{ overflowWrap: "anywhere", textAlign: { xs: "center", md: "left" } }}
      >
        {whiteUsername + " (white) vs. " + blackUsername + " (black)"}
      </Typography>
      <Box>
        <ChessBoardComponent state={gameState} />
      </Box>
      <ChessMovesNavigator state={gameState} setGameState={setGameState} />
    </Stack>
  );
}

export type { GameState };
export default GameViewer
