import { Card, CardContent, Link, Typography } from "@mui/material"
import { Link as RouterLink } from "react-router-dom"
import type { LichessGame } from "../../types/comparison"

function GameCard({ game, player }: { game: LichessGame, player: string }) {
  let isWhite = game.players.white.user?.name === player
  let otherUser = isWhite ? game.players.black.user : game.players.white.user;
  let otherUsername = otherUser === undefined ? "Unknown user" : otherUser.name;

  return (
    <Card sx={{ textAlign: "left", margin: "1%" }} variant="outlined">
      <CardContent>
        <Link component={RouterLink} variant="h5" color="primary" sx={{ textDecoration: "underline" }} to={`/games/${game.id}`}>
          {player} vs. {otherUsername}
        </Link>
        <Typography>
          {game.variant.substring(0, 1).toUpperCase() + game.variant.substring(1)} - {(isWhite && game.winner === "white") || (!isWhite && game.winner === "black") ? "Victory" : "Defeat"}
        </Typography>
      </CardContent>
    </Card>
  )
}

export default GameCard
