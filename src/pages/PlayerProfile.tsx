import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { type RatingHistory, type PlayerProfileData } from "../types/player";
import {
  fetchFullPlayerData,
  fetchRatingHistory,
} from "../services/playerService";
import PlayerModeList from "../components/players/PlayerModeList";
import { PlayerProfileCard } from "../components/players/PlayerProfileCard";
import { Alert, Box, Button, Grid, Stack, Typography } from "@mui/material";
import { Players } from "./Players";
import { normalizeRatingHistory } from "../utils/ratingUtils";
import { RatingHistoryPanel } from "../components/charts/RatingHistoryPanel";
import type { LichessGame } from "../types/comparison";
import { fetchRecentGames } from "../services/comparisonService";
import GameCard from "../components/chess/GameCard";
import { FavoriteButton } from "../components/dashboard/FavoriteButton";

export function PlayerProfile() {
  let navigate = useNavigate();

  const { username } = useParams();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PlayerProfileData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Rating History
  const [ratingHistory, setRatingHistory] = useState<RatingHistory[]>([]);
  const [ratingLoading, setRatingLoading] = useState(true);
  const [ratingError, setRatingError] = useState<string | null>(null);

  // Games
  const [games, setGames] = useState<LichessGame[]>([]);
  const [gamesError, setGamesError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    setRatingLoading(true);
    setRatingError(null);
    setRatingHistory([]);

    if (!username) {
      setError("Username is missing.");
      setData(null);
      setLoading(false);
      setRatingLoading(false);
      return;
    }

    fetchFullPlayerData(username)
      .then((result) => {
        setData(result);
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(
          err.message || "Something went wrong while loading this profile.",
        );
        setData(null);
        setLoading(false);
        setRatingLoading(false);
      });

    fetchRatingHistory(username)
      .then((rawHistory) => {
        setRatingHistory(normalizeRatingHistory(rawHistory));
        setRatingLoading(false);
      })
      .catch((err: Error) => {
        (setRatingError(err.message || "Failed to load rating history."),
          setRatingLoading(false));
      });

    fetchRecentGames(username, 5)
      .then(games => {
        setGames(games)
      })
      .catch(err => {
        setGamesError(err.message || "Failed to load games.")
      })
  }, [username]);

  if (loading) {
    return <p>Loading profile for {username}...</p>;
  }

  if (error || !data) {
    return (
      <>
        <Players />
        <p role="alert" style={{ color: "red", textAlign: "center" }}>
          {error || "Player not Found"}
        </p>
      </>
    );
  }

  const { user, status } = data;

  let gameCards = games.map((game, index) => {
    return <GameCard game={game} player={user.username} key={game.id} />
  })

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Grid container spacing={2} sx={{ justifyContent: "center" }}>
        <Stack spacing={1.5} sx={{ width: "800px" }}>
          <PlayerProfileCard user={user} status={status} />
          {/* Epic 9 (US-48, US-49): star this player for the dashboard.
              user.username is Lichess's own spelling, not whatever was typed in the URL.
              The key remounts the button when moving to another profile, so it
              re-reads whether THAT player is a favorite. */}
          <Box>
            <FavoriteButton key={user.username} username={user.username} />
          </Box>
          <Grid sx={{ width: "100%", maxWidth: "1000px" }}>
            {ratingLoading ? (
              <Typography>Loading rating history...</Typography>
            ) : ratingError ? (
              <Alert severity="error">{ratingError}</Alert>
            ) : (
              <RatingHistoryPanel
                key={username}
                ratingHistory={ratingHistory}
              />
            )}
          </Grid>
          <Button variant="contained" onClick={() => navigate(`/players/${username}/games`)}>
            View all games
          </Button>
          {gameCards}
        </Stack>
        <Grid>
          <PlayerModeList user={user} />
        </Grid>
      </Grid>
    </Box>
  );
}
