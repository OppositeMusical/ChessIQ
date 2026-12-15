import { CORE_GAMES } from "../constants/playerModes";

export function getPerformanceMode(gameMode: string): string | undefined {
  const normalize = (value: string) =>
    value.toLowerCase().replace(/[^a-z0-9]/g, "");

  return CORE_GAMES.find(
    (mode) => mode !== "puzzle" && normalize(mode) === normalize(gameMode),
  );
}
