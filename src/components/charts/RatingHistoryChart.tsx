import { Card, CardContent, Typography } from "@mui/material";
import type { RatingHistory } from "../../types/player";
import { LineChart } from "@mui/x-charts/LineChart";
interface RatingHistoryChartProps {
  history: RatingHistory;
}

export function RatingHistoryChart({ history }: RatingHistoryChartProps) {
  if (history.points.length === 0) {
    return <Typography>No rating history avaliable.</Typography>;
  }
  const dates = history.points.map((point) => point.date);
  const ratings = history.points.map((point) => point.rating);

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6">
          {history.gameMode.toLocaleUpperCase()} Rating History
        </Typography>

        <LineChart
          xAxis={[
            {
              data: dates,
              scaleType: "utc",
              valueFormatter: (date: Date) =>
                date.toLocaleDateString("en-US", {
                  timeZone: "UTC",
                }),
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
