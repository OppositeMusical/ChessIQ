import { Box, Button, Grid, InputBase, MenuItem, Paper, Select, Stack, Typography } from "@mui/material"
import { useRef, useState } from "react";
import { fetchRecentGames } from "../services/comparisonService";
import { Link as RouterLink, useParams } from "react-router-dom";
import GameCard from "../components/chess/GameCard";
import { useAsync } from "../hooks/useAsync";
import { LoadingState } from "../components/common/LoadingState";
import { ErrorState } from "../components/common/ErrorState";
import { EmptyState } from "../components/common/EmptyState";

type ResultFilter = "Any game result" | "victory" | "defeat";

/**
 * GameFinder: a player's last 100 games, filtered by opponent and result
 * (/players/:username/games).
 *
 * Epic 10 changes:
 *  - US-55/56/57: loading message, and an error with "Try again", instead of a
 *    page that stayed blank whether the games were loading or had failed.
 *  - US-58: says when the player has no games, or when no game matches the filters
 *    (with a "Clear filters" button), instead of an empty space.
 *  - US-54: the filter bar and game cards use the full width on phones.
 */
function GameFinder() {
  let [opponentUsername, setOpponentUsername] = useState<string>("");
  let [gameStatusFilter, setGameStatusFilter] = useState<ResultFilter>("Any game result");

  const opponentFilterRef = useRef<HTMLInputElement>(null);
  const gameStatusRef = useRef<HTMLSelectElement>(null);
  const { username } = useParams() as { username: string };

  // Keyed by username, so moving to another player's games loads theirs.
  const games = useAsync(`finder|${username}`, () => fetchRecentGames(username, 100));
  const allGames = games.status === "success" ? games.data : [];

  // The opponent filter is a plain "contains" check. It used to build a RegExp from
  // the typed text, which threw an error on characters like "(" or "?".
  const opponentQuery = opponentUsername.toUpperCase();
  const matchingGames = allGames.filter(game => {
    let whiteUsername = game.players.white.user?.name.toUpperCase();
    let blackUsername = game.players.black.user?.name.toUpperCase();
    return ((whiteUsername || "").includes(opponentQuery) && whiteUsername !== username.toUpperCase()) || ((blackUsername || "").includes(opponentQuery) && blackUsername !== username.toUpperCase());
  })
    .filter(game => {
      let isWhite = game.players.white.user?.name === username;
      let isWinner =
        (isWhite && game.winner === "white") || (!isWhite && game.winner === "black");

      if (gameStatusFilter == "victory") { return isWinner; }
      if (gameStatusFilter == "defeat") { return !isWinner; }
      return true;
    });

  let gameCards = matchingGames.map(game => {
      return (
        // One card a row on phones, two on tablets, three on desktop (US-54).
        // It used to be 2 of 12 columns on phones, far too narrow to read.
        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={game.id}>
          <GameCard game={game} player={username} />
        </Grid>
      )
    })

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
  }

  const clearFilters = () => {
    setOpponentUsername("");
    setGameStatusFilter("Any game result");
  }

  let results;
  if (games.status === "error") {
    results = <ErrorState message={games.error} onRetry={games.reload} />;
  } else if (games.status !== "success") {
    results = <LoadingState message={`Loading ${username}'s recent games...`} />;
  } else if (allGames.length === 0) {
    results = (
      <EmptyState
        title="No games yet"
        message={`Lichess has no recent games for ${username}.`}
      />
    );
  } else if (gameCards.length === 0) {
    results = (
      <EmptyState
        title="No games match these filters"
        message={`None of ${username}'s last ${allGames.length} games match.`}
        action={<Button variant="outlined" onClick={clearFilters}>Clear filters</Button>}
      />
    );
  } else {
    results = (
      <Grid container spacing={0} sx={{ justifyContent: "center" }} columns={12}>
        {gameCards}
      </Grid>
    );
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      {/* Smaller on phones so long usernames fit (US-54). */}
      <Typography
        variant="h1"
        sx={{ textAlign: "center", margin: "1%", overflowWrap: "anywhere", fontSize: { xs: "3rem", md: "6rem" } }}
      >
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
            // Full width on phones, half on larger screens (US-54).
            width: { xs: "100%", md: "50%" },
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
            sx={{ width: { xs: "45%", sm: "30%" }, textAlign: "center" }}
          >
            <MenuItem value={"Any game result"}>Any game result</MenuItem>
            <MenuItem value={"victory"}>Victories</MenuItem>
            <MenuItem value={"defeat"}>Defeats</MenuItem>
          </Select>
        </Paper>
      </Stack>
      <br />
      {results}
    </Box >
  )
}

export default GameFinder
