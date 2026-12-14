import { Box, Divider, Grid, IconButton, InputBase, Paper, Stack, Typography } from "@mui/material"
import type { LichessGame } from "../types/comparison";
import { useEffect, useRef, useState } from "react";
import { fetchRecentGames } from "../services/comparisonService";
import { useParams } from "react-router-dom";
import GameCard from "../components/chess/GameCard";

function GameFinder() {
  let [games, setGames] = useState<LichessGame[]>([]);
  let [opponentUsername, setOpponentUsername] = useState<string>("");

  const inputRef = useRef<HTMLInputElement>(null);
  const { username } = useParams() as { username: string };

  useEffect(() => {
    fetchRecentGames(username, 100)
      .then(games => {
        setGames(games);
      })
  }, []);

  let gameCards = games.filter(game => {
    const re = new RegExp(`.*${opponentUsername.toUpperCase()}.*`);
    let whiteUsername = game.players.white.user?.name.toUpperCase();
    let blackUsername = game.players.black.user?.name.toUpperCase();
    return (re.test(whiteUsername || "") && whiteUsername !== username.toUpperCase()) || (re.test(blackUsername || "") && blackUsername !== username.toUpperCase());
  }).map(game => {
    return (
      <Grid size={{ xs: 2, sm: 4, md: 4 }} key={game.id}>
        <GameCard game={game} player={username} />
      </Grid>
    )
  })

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Typography variant="h1" style={{ textAlign: "center", textDecoration: "underline" }}>
        {username}
      </Typography>
      <Box sx={{ position: "relative" }}>
        <Paper
          component="form"
          sx={{
            p: "2px 4px",
            display: "flex",
            alignItems: "center",
            width: "100%",
            boxSizing: "border-box",
          }}
          onSubmit={handleSubmit}
        >
          <InputBase
            inputRef={inputRef}
            sx={{ ml: 1, flex: 1, minWidth: 0 }}
            placeholder="Filter by opponent"
            autoComplete="off"
            value={opponentUsername}
            onChange={(e) => {
              setOpponentUsername(e.target.value);
            }}
          />
        </Paper>
      </Box>
      <br />
      <Grid container spacing={2} sx={{ justifyContent: "center" }} columns={{ xs: 4, sm: 8, md: 12 }}>
        {gameCards}
      </Grid>
    </Box >
  )
}

export default GameFinder
