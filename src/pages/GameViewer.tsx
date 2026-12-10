import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ChessBoardComponent from "../components/chess/ChessBoardComponent";
import { ChessBoard, ChessMoves } from "../types/ChessBoardTypes";
import ChessMovesNavigator from "../components/chess/ChessMovesNavigator";

type GameInfo = {
  moves: string
};

type GameState = {
  currentMove: number,
  board: ChessBoard,
  moves: ChessMoves
};

function GameViewer() {
  let params = useParams();

  let [gameState, setGameState] = useState<GameState | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      let response = await fetch(`https://lichess.org/game/export/${params.gameId}?moves=true`, {
        method: "GET",
        headers: {
          Accept: "application/json",
        }
      });
      let json = await response.json() as GameInfo;

      setGameState({
        currentMove: 0,
        board: new ChessBoard,
        moves: new ChessMoves(json.moves)
      });
    };

    fetchData();
  }, []);

  return (
    <div className="d-flex justify-content-center overflow-auto">
      <div>
        {gameState && <ChessBoardComponent state={gameState} />}
        {gameState && <ChessMovesNavigator state={gameState} setGameState={setGameState} />}
      </div>
    </div>
  );
}

export type { GameState };
export default GameViewer
