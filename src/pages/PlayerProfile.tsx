import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { PlayerProfileData } from "../types/player";
import { fetchFullPlayerData } from "../services/playerService";
import PlayerModeList from "../components/players/PlayerModeList";
import { PlayerProfileCard } from "../components/players/PlayerProfileCard";
import { PlayerSearchForm } from "../components/players/PlayerSearchForm";
import "./PlayerProfile.css";

export function PlayerProfile() {
  const { username } = useParams();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PlayerProfileData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    if (!username) {
      setError("Username is missing.");
      setData(null);
      setLoading(false);
      return;
    }

    fetchFullPlayerData(username)
      .then((result) => {
        setData(result);
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(
          err.message || "Something went wrong while loading this profile.",
        );
        setData(null);
        setLoading(false);
      });
  }, [username]);

  if (loading) {
    return <p>Loading prifle for {username}...</p>;
  }

  if (error || !data) {
    return (
      <>
        <p role="alert" style={{ color: "red" }}>
          {error || "Player not Found"}
        </p>
        <PlayerSearchForm initialValue={username ?? ""} />
      </>
    );
  }

  const { user, status } = data;
  console.log(user);
  return (
    <div className="player-profile">
      <PlayerProfileCard user={user} status={status} />
      <PlayerModeList user={user} />
    </div>
  );
}
