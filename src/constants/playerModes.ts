export const CORE_GAMES = [
  "bullet",
  "blitz",
  "rapid",
  "classical",
  "ultraBullet",
  "correspondence",
  "chess960",
  "atomic",
  "racingKings",
  "kingOfTheHill",
  "threeCheck",
  "antichess",
  "crazyhouse",
  "horde",
  "puzzle",
] as const;

export const PUZZLE_MODES = ["storm", "racer", "streak"] as const;

export const GAME_MODE_LABELS: Record<string, string> = {
  bullet: "Bullet",
  blitz: "Blitz",
  rapid: "Rapid",
  classical: "Classical",
  ultraBullet: "UltraBullet",
  crazyhouse: "Crazyhouse",
  chess960: "Chess960",
  kingOfTheHill: "King of the Hill",
  threeCheck: "Three-check",
  antichess: "Antichess",
  atomic: "Atomic",
  horde: "Horde",
  racingKings: "Racing Kings",
};