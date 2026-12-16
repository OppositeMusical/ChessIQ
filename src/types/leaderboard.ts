export interface LeaderboardPerformance {
  rating: number;
  progress: number;
}

export interface LeaderboardPlayer {
  id: string;
  username: string;
  title?: string;
  perfs: Record<string, LeaderboardPerformance>;
}

export type LeaderboardResponse = Record<
  string,
  LeaderboardPlayer[]
>;