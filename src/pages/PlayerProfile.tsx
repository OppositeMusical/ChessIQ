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
import { PlayerStatsCard } from "../components/players/PlayerStatsCard";
import { RecentActivitiesCard } from "../components/players/RecentActivitiesCard";
import { LoadingState } from "../components/common/LoadingState";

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
  // Epic 10 (US-55): the recent games used to appear with no sign they were coming.
  const [gamesLoading, setGamesLoading] = useState(true);

  const [selectedMode, setSelectedMode] = useState<string>("Blitz");

  useEffect(() => {
    setLoading(true);
    setError(null);

    setRatingLoading(true);
    setRatingError(null);
    setRatingHistory([]);

    // Clear the last player's games error, now that it's shown on the page.
    setGamesError(null);
    setGamesLoading(true);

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
      .then((games) => {
        setGames(games);
      })
      .catch((err) => {
        setGamesError(err.message || "Failed to load games.");
      })
      .finally(() => setGamesLoading(false));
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

  let gameCards = games.map((game) => {
    return <GameCard game={game} player={user.username} key={game.id} />;
  });

  const availableModes = ratingHistory.filter(
    (history) => history.points.length > 0,
  );

  const activeMode =
    availableModes.find((history) => history.gameMode === selectedMode)
      ?.gameMode ?? availableModes[0]?.gameMode;

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Grid container spacing={2} sx={{ justifyContent: "center" }}>
        <Stack
          spacing={2}
          sx={{
            width: "100%",
            maxWidth: 800,
            minWidth: 0,
          }}
        >
          <PlayerProfileCard user={user} status={status} />
          {/* Epic 9 (US-48, US-49): star this player for the dashboard.
              user.username is Lichess's own spelling, not whatever was typed in the URL.
              The key remounts the button when moving to another profile, so it
              re-reads whether THAT player is a favorite. */}
          <Box>
            <FavoriteButton key={user.username} username={user.username} />
          </Box>

          <Grid sx={{ width: "100%" }}>
            {ratingLoading ? (
              <Typography>Loading rating history...</Typography>
            ) : ratingError ? (
              <Alert severity="error">{ratingError}</Alert>
            ) : (
              <RatingHistoryPanel
                key={username}
                ratingHistory={ratingHistory}
                selectedMode={activeMode ?? ""}
                onModeChange={setSelectedMode}
              />
            )}
          </Grid>

          {activeMode && (
            <PlayerStatsCard
              username={user.username}
              selectedMode={activeMode}
            />
          )}
          <RecentActivitiesCard username={user.username} />
          <Button
            variant="contained"
            onClick={() => navigate(`/players/${username}/games`)}
          >
            View all games
          </Button>
          {/* Epic 6: openings, win rates, movement heatmap and playing style. */}
          <Button
            variant="outlined"
            onClick={() => navigate(`/players/${username}/openings`)}
          >
            Openings and playing style
          </Button>
          {/* gamesError was stored but never shown, so a failed download just
              looked like a player with no games. Show it like the rating error. */}
          {gamesLoading ? (
            <LoadingState message="Loading recent games..." />
          ) : gamesError ? (
            <Alert severity="error">{gamesError}</Alert>
          ) : (
            gameCards
          )}
        </Stack>
        <Grid>
          <PlayerModeList user={user} />
        </Grid>
      </Grid>
    </Box>
  );
}
