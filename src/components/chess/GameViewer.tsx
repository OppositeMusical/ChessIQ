import { useEffect, useState } from "react";
import ChessBoardComponent from "./ChessBoardComponent";
import { useParams } from "react-router-dom";

type GameInfo = {
  moves: string
};

function GameViewer() {
  let params = useParams();

  let [gameInfo, setGameInfo] = useState<GameInfo | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      let response = await fetch(`https://lichess.org/game/export/${params.gameId}?moves=true`, {
        method: "GET",
        headers: {
          Accept: "application/json",
        }
      });
      let json = await response.json() as GameInfo;
      setGameInfo(json);
    };

    fetchData();
  }, []);

  return (
    gameInfo && <ChessBoardComponent pgn={gameInfo.moves} />
  );
}

export default GameViewer
