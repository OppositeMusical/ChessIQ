import { lichessJson } from "./apiClient";
import type { LeaderboardResponse } from "../types/leaderboard";

export function fetchLeaderboards(): Promise<LeaderboardResponse> {
  return lichessJson<LeaderboardResponse>("/api/player");
}