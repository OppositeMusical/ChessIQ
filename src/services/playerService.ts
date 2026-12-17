import type {
  LichessUserResponse,
  LichessUserStatusResponse,
  PlayerActivity,
  PlayerPerformance,
  PlayerProfileData,
  PlayerStatus,
  RatingHistoryRaw,
} from "../types/player";
import { describeHttpError, lichessFetch, lichessJson } from "./apiClient";

// Epic 10 (US-56, US-57): the profile, status and rating-history requests used to
// call fetch() directly, so they skipped apiClient's one-at-a-time queue and its
// rate-limit handling, and showed raw errors like "Failed to fetch player profile: 500".
// They now go through lichessFetch, which adds the queue, the 429 wait and a clear
// "couldn't reach Lichess" message. They use lichessFetch rather than lichessJson
// because lichessJson caches for the whole session, and a player's online status
// and ratings change while you browse; these should be fresh on every visit.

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
  const response = await lichessFetch(
    `/api/user/${trimmedUser}?trophies=true&profile=true&rank=true&fideId=false`,
  );

  if (response.status === 404) {
    throw new Error(`Player "${trimmedUser}" was not found on Lichess`);
  }

  if (!response.ok) {
    throw new Error(describeHttpError(response.status));
  }

  return response.json();
}

export async function fetchPlayerStatus(
  username: string,
): Promise<PlayerStatus> {
  const trimmedUser = encodeURIComponent(username.trim());
  const response = await lichessFetch(
    `/api/users/status?ids=${trimmedUser}&withSignal=true&withGameIds=true&withGameMetas=true`,
  );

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
  const response = await lichessFetch(`/api/user/${trimmedUser}/rating-history`);

  if (!response.ok) {
    throw new Error(describeHttpError(response.status));
  }
  return (await response.json()) as RatingHistoryRaw[];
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
