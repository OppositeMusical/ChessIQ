import { useState } from "react";
import type { RatingHistory, RatingTimeRange } from "../../types/player";
import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { filterRatingHistoryByTime } from "../../utils/ratingUtils";
import { PlayerRatingHistoryChart } from "./PlayerRatingHistoryChart";

interface RatingHistoryPanelProps {
  ratingHistory: RatingHistory[];
  selectedMode: string;
  onModeChange: (mode: string) => void;
}

export function RatingHistoryPanel({
  ratingHistory,
  selectedMode,
  onModeChange,
}: RatingHistoryPanelProps) {
  const [timeRange, setTimeRange] = useState<RatingTimeRange>("ALL");

  const availableModes = ratingHistory.filter(
    (history) => history.points.length > 0,
  );

  const selectedHistory =
    availableModes.find((history) => history.gameMode === selectedMode) ??
    availableModes[0];

  if (!selectedHistory) {
    return <Typography>No rating history available.</Typography>;
  }

  const filteredHistory: RatingHistory = {
    gameMode: selectedHistory.gameMode,
    points: filterRatingHistoryByTime(selectedHistory.points, timeRange),
  };

  return (
    <Box sx={{ width: "100%" }}>
      <Stack spacing={2}>
        {/* Filtering controls */}
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          sx={{
            justifyContent: "space-between",
            alignItems: { xs: "stretch", md: "center" },
          }}
        >
          {/* Game mode filter */}
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="game-mode-label">Game Mode</InputLabel>

            <Select
              labelId="game-mode-label"
              value={selectedHistory.gameMode}
              label="Game Mode"
              onChange={(event) => onModeChange(event.target.value)}
            >
              {availableModes.map((history) => (
                <MenuItem key={history.gameMode} value={history.gameMode}>
                  {history.gameMode}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Time range filter */}
          <ToggleButtonGroup
            value={timeRange}
            exclusive
            size="small"
            color="primary"
            aria-label="Rating history time range"
            onChange={(_, newRange: RatingTimeRange | null) => {
              if (newRange !== null) {
                setTimeRange(newRange);
              }
            }}
          >
            <ToggleButton value="1M">1M</ToggleButton>
            <ToggleButton value="3M">3M</ToggleButton>
            <ToggleButton value="6M">6M</ToggleButton>
            <ToggleButton value="1Y">1Y</ToggleButton>
            <ToggleButton value="ALL">All</ToggleButton>
          </ToggleButtonGroup>
        </Stack>

        {/* Rating history chart */}
        {filteredHistory.points.length === 1 ? (
          <Typography color="text.secondary" sx={{ textAlign: "center" }}>
            Only one rating for this time range:{" "}
            {filteredHistory.points[0].rating}
          </Typography>
        ) : filteredHistory.points.length > 0 ? (
          <PlayerRatingHistoryChart history={filteredHistory} />
        ) : (
          <Typography color="text.secondary" sx={{ textAlign: "center" }}>
            No rating history available for this time range.
          </Typography>
        )}
      </Stack>
    </Box>
  );
}
