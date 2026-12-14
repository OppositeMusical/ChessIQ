import { Box, Card, CardContent, Typography } from "@mui/material";
import type { RatingHistory } from "../../types/player";
import { LineChart } from "@mui/x-charts/LineChart";
interface RatingHistoryChartProps {
  history: RatingHistory;
}

export function PlayerRatingHistoryChart({ history }: RatingHistoryChartProps) {
  if (history.points.length === 0) {
    return <Typography>No rating history avaliable.</Typography>;
  }
  const dates = history.points.map((point) => point.date);
  const ratings = history.points.map((point) => point.rating);

  const highestRating = Math.max(...ratings);
  const lowestRating = Math.min(...ratings);
  const currentRating = ratings[ratings.length - 1];

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6">
          {history.gameMode.toLocaleUpperCase()} Rating History
        </Typography>
        <Box sx={{ display: "flex", gap: 5, justifyContent: "center" }}>
          <Typography component="span" color="success">
            Highest Rating: {highestRating}
          </Typography>
          <Typography component="span" color="textPrimary">
            Current Rating: {currentRating}
          </Typography>
          <Typography component="span" color="error">
            Lowest Rating: {lowestRating}
          </Typography>
        </Box>

        <LineChart
          xAxis={[
            {
              data: dates,
              scaleType: "utc",
              valueFormatter: (date: Date | null | undefined) =>
                date?.toLocaleDateString("en-US", {
                  timeZone: "UTC",
                }) ?? "",
            },
          ]}
          series={[
            {
              data: ratings,
              label: history.gameMode.toLocaleUpperCase(),
              showMark: ratings.length === 1,
              curve: "linear",
            },
          ]}
          height={350}
          grid={{ horizontal: true }}
        />
      </CardContent>
    </Card>
  );
}
