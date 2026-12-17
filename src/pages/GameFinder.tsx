import { Box, Button, Grid, InputBase, MenuItem, Paper, Select, Stack, Typography } from "@mui/material"
import type { LichessGame } from "../types/comparison";
import { useEffect, useRef, useState } from "react";
import { fetchRecentGames } from "../services/comparisonService";
import { Link as RouterLink, useParams } from "react-router-dom";
import GameCard from "../components/chess/GameCard";

function GameFinder() {
  let [games, setGames] = useState<LichessGame[]>([]);
  let [opponentUsername, setOpponentUsername] = useState<string>("");
  let [gameStatusFilter, setGameStatusFilter] = useState<"Any game result" | "victory" | "defeat">("Any game result");

  const opponentFilterRef = useRef<HTMLInputElement>(null);
  const gameStatusRef = useRef<HTMLSelectElement>(null);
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
  })
    .filter(game => {
      let isWhite = game.players.white.user?.name === username;
      let isWinner =
        (isWhite && game.winner === "white") || (!isWhite && game.winner === "black");

      if (gameStatusFilter == "victory") { return isWinner; }
      if (gameStatusFilter == "defeat") { return !isWinner; }
      return true;
    })
    .map(game => {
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
      <Typography variant="h1" sx={{ textAlign: "center", margin: "1%" }}>
        {username}
      </Typography>
      {/*
        Epic 6: someone browsing a player's games is likely to want the summary of
        those games too, so link straight to it instead of making them go back to
        the profile. It's a real link (not a click handler), so it can be opened in
        a new tab. The openings page downloads its own games, so nothing loads here.
      */}
      <Box sx={{ textAlign: "center", mb: 2 }}>
        <Button
          variant="outlined"
          component={RouterLink}
          to={`/players/${encodeURIComponent(username)}/openings`}
        >
          Openings and playing style
        </Button>
      </Box>
      <Stack sx={{ position: "relative", alignItems: "center" }}>
        <Paper
          component="form"
          sx={{
            p: "2px 4px",
            display: "flex",
            alignItems: "center",
            width: "50%",
            boxSizing: "border-box",
          }}
          onSubmit={handleSubmit}
        >
          <InputBase
            inputRef={opponentFilterRef}
            sx={{ ml: 1, flex: 1, minWidth: 0 }}
            placeholder="Filter by opponent"
            autoComplete="off"
            value={opponentUsername}
            onChange={(e) => {
              setOpponentUsername(e.target.value);
            }}
          />
          <Select
            ref={gameStatusRef}
            value={gameStatusFilter}
            onChange={e => setGameStatusFilter(e.target.value)}
            sx={{ width: "30%", textAlign: "center" }}
          >
            <MenuItem value={"Any game result"}>Any game result</MenuItem>
            <MenuItem value={"victory"}>Victories</MenuItem>
            <MenuItem value={"defeat"}>Defeats</MenuItem>
          </Select>
        </Paper>
      </Stack>
      <br />
      <Grid container spacing={0} sx={{ justifyContent: "center" }} columns={12}>
        {gameCards}
      </Grid>
    </Box >
  )
}

export default GameFinder
