import type {
  LichessUserResponse,
  LichessUserStatusResponse,
  PlayerActivity,
  PlayerPerformance,
  PlayerProfileData,
  PlayerStatus,
  RatingHistoryRaw,
} from "../types/player";
import { lichessJson } from "./apiClient";

const LICHESS_BASE_URL = "https://lichess.org";

export function validateUsername(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return "Please enter a Lichess username.";
  if (trimmed.length < 2 || trimmed.length > 30) {
    return "Username must be between 2 and 30 characters.";
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return "Username can only contain letters, numbers, underscores, and hyphens.";
  }
  return null;
}

export async function fetchPlayerProfile(
  username: string,
): Promise<LichessUserResponse> {
  const trimmedUser = encodeURIComponent(username.trim());
  const url = `${LICHESS_BASE_URL}/api/user/${trimmedUser}?trophies=true&profile=true&rank=true&fideId=false`;
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (response.status === 404) {
    throw new Error(`Player "${trimmedUser}" was not found on Lichess`);
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch player profile: ${response.status}`);
  }

  return response.json();
}

export async function fetchPlayerStatus(
  username: string,
): Promise<PlayerStatus> {
  const trimmedUser = encodeURIComponent(username.trim());
  const url = `${LICHESS_BASE_URL}/api/users/status?ids=${trimmedUser}&withSignal=true&withGameIds=true&withGameMetas=true`;
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  const list: LichessUserStatusResponse[] = await response.json();
  const entry = list[0];

  return {
    isOnline: Boolean(entry?.online),
    isPlaying: Boolean(entry?.playing),
    playingId: entry?.playingId,
    signal: entry?.signal,
  };
}

export async function fetchFullPlayerData(
  username: string,
): Promise<PlayerProfileData> {
  const user = await fetchPlayerProfile(username);
  const status = await fetchPlayerStatus(username);
  return { user, status };
}

// Rating history

export async function fetchRatingHistory(
  username: string,
): Promise<RatingHistoryRaw[]> {
  const trimmedUser = encodeURIComponent(username.trim());
  const url = `${LICHESS_BASE_URL}/api/user/${trimmedUser}/rating-history`;
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch rating history: ${response.status}`);
  }
  const data: RatingHistoryRaw[] = await response.json();

  console.log("Rating history:", data);
  console.log(response);

  return data;
}

// Player performance

export async function fetchPlayerPerformance(
  username: string,
  gameMode: string,
): Promise<PlayerPerformance> {
  const user = encodeURIComponent(username.trim());
  const mode = encodeURIComponent(gameMode);

  return lichessJson<PlayerPerformance>(`/api/user/${user}/perf/${mode}`);
}

// Player activity

export async function fetchPlayerActivity(
  username: string,
): Promise<PlayerActivity[]> {
  const user = encodeURIComponent(username.trim());

  return lichessJson<PlayerActivity[]>(`/api/user/${user}/activity`);
}
