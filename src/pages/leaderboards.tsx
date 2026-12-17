import {
  Alert,
  Box,
  Grid,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";

import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";

import { useAsync } from "../hooks/useAsync";

import { fetchLeaderboards } from "../services/leaderboardService";

import { LeaderboardCard } from
  "../components/leaderboards/LeaderboardCard";

import { ErrorState } from "../components/common/ErrorState";

export function Leaderboards() {
  const leaderboards = useAsync(
    "leaderboards",
    fetchLeaderboards,
  );

  return (
    <Stack spacing={3}>
      {/* Page header */}

      <Box>
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ alignItems: "center" }}
        >
          <EmojiEventsIcon
            color="primary"
            fontSize="large"
          />

          <Typography
            variant="h4"
            component="h1"
            sx={{ fontWeight: 700 }}
          >
            Leaderboards
          </Typography>
        </Stack>

        <Typography
          variant="body1"
          color="text.secondary"
          sx={{ mt: 0.5 }}
        >
          Top 10 players across all game modes
        </Typography>
      </Box>

      {/* Loading state */}

      {leaderboards.status === "loading" && (
        <Grid container spacing={2}>
          {Array.from({ length: 6 }, (_, index) => (
            <Grid
              key={index}
              size={{ xs: 12, sm: 6, md: 4 }}
            >
              <Skeleton
                variant="rounded"
                height={520}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Error state */}

      {/* Epic 10 (US-57): "Try again", disabled while Lichess is rate-limiting us. */}
      {leaderboards.status === "error" && (
        <ErrorState
          message={leaderboards.error}
          onRetry={leaderboards.reload}
        />
      )}

      {/* Empty state */}

      {leaderboards.status === "success" &&
        Object.keys(leaderboards.data).length === 0 && (
          <Alert severity="info">
            No leaderboards are currently available.
          </Alert>
        )}

      {/* Leaderboard cards */}

      {leaderboards.status === "success" && (
        <Grid container spacing={2}>
          {Object.entries(leaderboards.data).map(
            ([mode, players]) => (
              <Grid
                key={mode}
                size={{ xs: 12, sm: 6, md: 4 }}
              >
                <LeaderboardCard
                  mode={mode}
                  players={players}
                />
              </Grid>
            ),
          )}
        </Grid>
      )}
    </Stack>
  );
}