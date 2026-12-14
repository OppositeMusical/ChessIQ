import type {
  RatingHistory,
  RatingHistoryRaw,
  RatingPoint,
  RatingTimeRange,
} from "../types/player";

export function normalizeRatingHistory(
  rawHistory: RatingHistoryRaw[],
): RatingHistory[] {
  return rawHistory.map((history) => ({
    gameMode: history.name,

    points: history.points.map(([year, month, day, rating]) => ({
      date: new Date(Date.UTC(year, month, day)),
      rating: rating,
    })),
  }));
}

export function filterRatingHistoryByTime(
  points: RatingPoint[],
  timeRange: RatingTimeRange,
): RatingPoint[] {
  if (timeRange === "ALL") {
    return points;
  }

  const rangeInDays = {
    "1M": 30,
    "3M": 90,
    "6M": 180,
    "1Y": 365,
  };

  const latestDate = new Date(
    Math.max(...points.map((point) => point.date.getTime())),
  );

  const cutOffDate = new Date(latestDate);

  cutOffDate.setUTCDate(cutOffDate.getUTCDate() - (rangeInDays[timeRange] - 1));

  return points.filter(
    (point) => point.date >= cutOffDate && point.date <= latestDate,
  );
}
