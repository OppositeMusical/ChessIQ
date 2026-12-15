import { Button, Card, CardContent, Link, Stack, Typography } from "@mui/material"
import { Link as RouterLink } from "react-router-dom"
import type { LichessGame } from "../../types/comparison"
import { Star, StarBorder } from "@mui/icons-material";
import { useState } from "react";

function GameCard({ game, player }: { game: LichessGame, player: string }) {
  const bookmarkedGamesKey = "bookmarked_games";

  let isWhite = game.players.white.user?.name === player
  let otherUser = isWhite ? game.players.black.user : game.players.white.user;
  let otherUsername = otherUser === undefined ? "Unknown user" : otherUser.name;

  let lsBookmarkedGames = localStorage.getItem(bookmarkedGamesKey);
  let bookmarkedGames: string[] = lsBookmarkedGames === null ? [] : JSON.parse(lsBookmarkedGames);

  let [isBookmarked, setIsBookmarked] = useState(bookmarkedGames.find(value => value === game.id) !== undefined);

  let setBookmarked = () => {
    if (!isBookmarked) {
      bookmarkedGames.push(game.id);
      localStorage.setItem(bookmarkedGamesKey, JSON.stringify(bookmarkedGames));
      setIsBookmarked(true);
    }
  }

  let setNotBookmarked = () => {
    if (isBookmarked) {
      bookmarkedGames = bookmarkedGames.filter(value => value !== game.id);
      localStorage.setItem(bookmarkedGamesKey, JSON.stringify(bookmarkedGames));
      setIsBookmarked(false);
    }
  }

  return (
    <Card sx={{ textAlign: "left", margin: "1%" }} variant="outlined">
      <CardContent>
        <Stack direction="row">
          {isBookmarked ? <Button onClick={setNotBookmarked}><Star /></Button> : <Button onClick={setBookmarked}><StarBorder /></Button>}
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
