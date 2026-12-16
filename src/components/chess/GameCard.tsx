import { Button, Card, CardContent, Link, Stack, Typography } from "@mui/material"
import { Link as RouterLink } from "react-router-dom"
import type { LichessGame } from "../../types/comparison"
import Bookmark from "@mui/icons-material/Bookmark";
import BookmarkBorder from "@mui/icons-material/BookmarkBorder";
import { useState } from "react";
import { addBookmark, isBookmarked, removeBookmark, type GameToBookmark } from "../../services/bookmarkService";
import { useAuth } from "../../hooks/useAuth";

function GameCard({ game, player }: { game: LichessGame, player: string }) {
  const { session } = useAuth();

  let isWhite = game.players.white.user?.name === player
  let otherUser = isWhite ? game.players.black.user : game.players.white.user;
  let otherUsername = otherUser === undefined ? "Unknown user" : otherUser.name;

  let isBookmarkedDefault = session !== null ? isBookmarked(session.userId, game.id) : false;

  let [gameIsBookmarked, setGameIsBookmarked] = useState(isBookmarkedDefault);

  let whiteUser = game.players.white.user?.name || "Anonymous/AI";
  let blackUser = game.players.black.user?.name || "Anonymous/AI";

  let gameToBookmark: GameToBookmark = {
    gameId: game.id,
    white: whiteUser,
    black: blackUser,
    perf: game.perf,
    result: game.status
  };

  function bookmark() {
    if (session !== null) {
      addBookmark(session.userId, gameToBookmark);
      setGameIsBookmarked(true);
    }
  }

  function unbookmark() {
    if (session !== null) {
      removeBookmark(session.userId, game.id);
      setGameIsBookmarked(false);
    }
  }

  return (
    <Card sx={{ textAlign: "left", margin: "1%" }} variant="outlined">
      <CardContent>
        <Stack direction="row">
          {
            session !== null &&
            (gameIsBookmarked ? <Button onClick={unbookmark}><Bookmark /></Button> : <Button onClick={bookmark}><BookmarkBorder /></Button>)
          }
          <Link component={RouterLink} variant="h6" color="primary" sx={{ textDecoration: "underline" }} to={`/games/${game.id}`}>
            {player} vs. {otherUsername}
          </Link>
        </Stack>
        <Typography>
          {game.variant.substring(0, 1).toUpperCase() + game.variant.substring(1)} - {(isWhite && game.winner === "white") || (!isWhite && game.winner === "black") ? "Victory" : "Defeat"}
        </Typography>
      </CardContent>
    </Card>
  )
}

export default GameCard
