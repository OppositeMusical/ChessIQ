import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ChessBoardComponent from "../components/chess/ChessBoardComponent";
import { ChessBoard, ChessMoves } from "../types/ChessBoardTypes";
import ChessMovesNavigator from "../components/chess/ChessMovesNavigator";
import { Grid, Typography } from "@mui/material";
import type { LichessGame } from "../types/comparison";

type GameState = {
  currentMove: number,
  board: ChessBoard,
  moves: ChessMoves,
  flipped: boolean
};

function GameViewer() {
  let params = useParams();

  let [gameState, setGameState] = useState<GameState | null>(null);
  let [game, setGame] = useState<LichessGame | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      let response = await fetch(`https://lichess.org/game/export/${params.gameId}?moves=true`, {
        method: "GET",
        headers: {
          Accept: "application/json",
        }
      });
      let json = await response.json() as LichessGame
      setGame(json);

      setGameState({
        currentMove: 0,
        board: new ChessBoard,
        moves: new ChessMoves(json.moves),
        flipped: false
      });
    };

    fetchData();
  }, []);

  let whiteUser = game?.players.white.user;
  let blackUser = game?.players.black.user;

  let whiteUsername = whiteUser === undefined ? "Unknown user" : whiteUser.name;
  let blackUsername = blackUser === undefined ? "Unknown user" : blackUser.name;

  return (
    <Grid>
      <Typography variant="h3" color="primary">
        {game && whiteUsername + " (white) vs. " + blackUsername + " (black)"}
      </Typography>
      <br />
      {gameState && <ChessBoardComponent state={gameState} />}
      {gameState && <ChessMovesNavigator state={gameState} setGameState={setGameState} />}
    </Grid>
  );
}

export type { GameState };
export default GameViewer
