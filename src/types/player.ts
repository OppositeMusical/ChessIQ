export interface PerfStat {
  games: number;
  rating: number;
  rd: number;
  prog: number;
  rank?: number;
  prov?: boolean;
}

export interface PuzzleModePerfStat {
  runs: number;
  score: number;
}

export interface PlayerPerfs {
  chess960?: PerfStat;
  atomic?: PerfStat;
  racingKings?: PerfStat;
  ultraBullet?: PerfStat;
  blitz?: PerfStat;
  kingOfTheHill?: PerfStat;
  threeCheck?: PerfStat;
  antichess?: PerfStat;
  crazyhouse?: PerfStat;
  bullet?: PerfStat;
  correspondence?: PerfStat;
  horde?: PerfStat;
  puzzle?: PerfStat;
  classical?: PerfStat;
  rapid?: PerfStat;
  storm?: PuzzleModePerfStat;
  racer?: PuzzleModePerfStat;
  streak?: PuzzleModePerfStat;
}

export interface GameCount {
  all: number;
  rated: number;
  draw: number;
  loss: number;
  win: number;
  bookmark?: number;
  playing?: number;
  import?: number;
  me?: number;
}

export interface PlayerTrophy {
  type: string;
  name: string;
  perf?: string;
  top?: number;
  date?: number;
  icon?: string;
  url?: string;
}

export interface LichessProfileDetails {
  flag?: string;
  location?: string;
  bio?: string;
  realName?: string;
  fideRating?: number;
  uscfRating?: number;
  ecfRating?: number;
  links?: string;
}

export interface LichessUserResponse {
  id: string;
  username: string;
  title?: string;
  patron?: boolean;
  disabled?: boolean;
  tosViolation?: boolean;
  perfs?: PlayerPerfs;
  createdAt?: number;
  seenAt?: number;
  playTime?: {
    total: number;
    tv?: number;
  };
  profile?: LichessProfileDetails;
  url?: string;
  count?: GameCount;
  trophies?: PlayerTrophy[];
}

export interface LichessUserStatusResponse {
  id: string;
  name: string;
  online?: boolean;
  playing?: boolean;
  playingId?: string;
  signal?: number;
}

export interface PlayerStatus {
  isOnline: boolean;
  isPlaying: boolean;
  playingId?: string;
  signal?: number;
}

export interface PlayerProfileData {
  user: LichessUserResponse;
  status: PlayerStatus;
}

// Rating history

export type RatingPointRaw = [
  year: number,
  month: number,
  day: number,
  rating: number,
];

export interface RatingHistoryRaw {
  name: string;
  points: RatingPointRaw[];
}

export interface RatingPoint {
  date: Date;
  rating: number;
}

export interface RatingHistory {
  gameMode: string;
  points: RatingPoint[];
}

export type RatingTimeRange = "1M" | "3M" | "6M" | "1Y" | "ALL";

// Player performance statistics

export interface GameResults {
  win: number;
  loss: number;
  draw: number;
}

export interface StreakValue {
  v: number;
}

export interface ResultStreak {
  cur: StreakValue;
  max: StreakValue;
}

export interface PlayerPerformance {
  stat?: {
    count: GameResults & {
      all: number;
      rated: number;
    };

    resultStreak: {
      win: ResultStreak;
      loss: ResultStreak;
    };
  };
}

// Player Activity

export interface ActivityScore extends GameResults {
  rp?: {
    before: number;
    after: number;
  };
}

export interface ActivityFollowers {
  ids: string[];
  nb?: number;
}

export interface PlayerActivity {
  interval: {
    start: number;
    end: number;
  };

  games?: Record<string, ActivityScore>;

  puzzles?: {
    score: ActivityScore;
  };

  follows?: {
    in?: ActivityFollowers;
  };
}
