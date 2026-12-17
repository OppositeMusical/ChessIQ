import {
  Alert,
  Box,
  Card,
  CardContent,
  Divider,
  Grid,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";

import { useAsync } from "../../hooks/useAsync";
import { fetchPlayerPerformance } from "../../services/playerService";
import { getPerformanceMode } from "../../utils/playerStatsUtils";
import { GameResultPieChart } from "../charts/GameResultPieChart";
import { ErrorState } from "../common/ErrorState";

interface PlayerStatsCardProps {
  username: string;
  selectedMode: string;
}

export function PlayerStatsCard({
  username,
  selectedMode,
}: PlayerStatsCardProps) {
  const mode = getPerformanceMode(selectedMode);

  const performance = useAsync(mode ? `${username}|${mode}` : null, () =>
    fetchPlayerPerformance(username, mode!),
  );

  if (!mode) {
    return (
      <Alert severity="info">
        Game statistics are unavailable for this mode.
      </Alert>
    );
  }

  if (performance.status === "loading" || performance.status === "idle") {
    return <Skeleton variant="rounded" height={350} />;
  }

  if (performance.status === "error") {
    return <ErrorState message={performance.error} onRetry={performance.reload} />;
  }

  const stats = performance.data.stat;

  if (!stats) {
    return (
      <Typography color="text.secondary">
        No performance statistics available.
      </Typography>
    );
  }

  const { count, resultStreak } = stats;

  const total = count.win + count.loss + count.draw;

  const percentage = (value: number) =>
    total === 0 ? "0.0" : ((value / total) * 100).toFixed(1);

  const currentWin = resultStreak.win.cur.v;
  const currentLoss = resultStreak.loss.cur.v;

  const currentStreak =
    currentWin > 0
      ? `${currentWin} W`
      : currentLoss > 0
        ? `${currentLoss} L`
        : "None";

  return (
    <Card variant="outlined">
      <CardContent>
        <Stack spacing={2}>
          <Box>
            <Typography variant="h6">{selectedMode} Performance</Typography>

            <Typography variant="body2" color="text.secondary">
              All time · {total.toLocaleString()} games
            </Typography>
          </Box>

          <Grid container spacing={2} sx={{ alignItems: "center" }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <GameResultPieChart results={count} />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Stack spacing={2}>
                <ResultRow
                  label="Wins"
                  value={count.win}
                  percentage={percentage(count.win)}
                  color="success.main"
                />

                <ResultRow
                  label="Losses"
                  value={count.loss}
                  percentage={percentage(count.loss)}
                  color="error.main"
                />

                <ResultRow
                  label="Draws"
                  value={count.draw}
                  percentage={percentage(count.draw)}
                  color="grey.500"
                />
              </Stack>
            </Grid>
          </Grid>

          <Divider />

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StreakStat
                label="Longest Win Streak"
                value={resultStreak.win.max.v}
                color="success.main"
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <StreakStat
                label="Longest Loss Streak"
                value={resultStreak.loss.max.v}
                color="error.main"
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <StreakStat
                label="Current Streak"
                value={currentStreak}
                color={
                  currentWin > 0
                    ? "success.main"
                    : currentLoss > 0
                      ? "error.main"
                      : "text.secondary"
                }
              />
            </Grid>
          </Grid>
        </Stack>
      </CardContent>
    </Card>
  );
}

interface ResultRowProps {
  label: string;
  value: number;
  percentage: string;
  color: string;
}

function ResultRow({ label, value, percentage, color }: ResultRowProps) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
      <Box
        sx={{
          width: 12,
          height: 12,
          borderRadius: "50%",
          bgcolor: color,
        }}
      />

      <Typography sx={{ flexGrow: 1 }}>{label}</Typography>

      <Typography sx={{ fontWeight: 600 }}>{value.toLocaleString()}</Typography>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ minWidth: 65, textAlign: "right" }}
      >
        {percentage}%
      </Typography>
    </Stack>
  );
}

interface StreakStatProps {
  label: string;
  value: string | number;
  color: string;
}

function StreakStat({ label, value, color }: StreakStatProps) {
  return (
    <Box sx={{ textAlign: "center" }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>

      <Typography
        variant="h5"
        sx={{
          fontWeight: 700,
          color,
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}
