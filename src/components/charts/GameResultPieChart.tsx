import { PieChart } from "@mui/x-charts/PieChart";
import { Typography, useTheme } from "@mui/material";
import type { GameResults } from "../../types/player";

interface GameResultPieChartProps {
  results: GameResults;
}

export function GameResultPieChart({ results }: GameResultPieChartProps) {
  const theme = useTheme();

  const total = results.win + results.loss + results.draw;

  if (total === 0) {
    return (
      <Typography color="text.secondary">
        No completed games available.
      </Typography>
    );
  }

  const chartData = [
    {
      id: "win",
      value: results.win,
      label: "Wins",
      color: theme.palette.success.main,
    },
    {
      id: "loss",
      value: results.loss,
      label: "Losses",
      color: theme.palette.error.main,
    },
    {
      id: "draw",
      value: results.draw,
      label: "Draws",
      color: theme.palette.grey[500],
    },
  ];

  return (
    <PieChart
      series={[
        {
          data: chartData,
          innerRadius: 55,
          outerRadius: 95,
          paddingAngle: 3,
          cornerRadius: 5,
          valueFormatter: (item) =>
            `${item.value.toLocaleString()} (${(
              (item.value / total) *
              100
            ).toFixed(1)}%)`,
        },
      ]}
      height={250}
      hideLegend
    />
  );
}
