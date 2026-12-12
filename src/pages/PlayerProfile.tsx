import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { PlayerProfileData } from "../types/player";
import { fetchFullPlayerData } from "../services/playerService";
import PlayerModeList from "../components/players/PlayerModeList";
import { PlayerProfileCard } from "../components/players/PlayerProfileCard";
import { Box, Grid } from "@mui/material";
import { Players } from "./Players";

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
    return <p>Loading profile for {username}...</p>;
  }

  if (error || !data) {
    return (
      <>
        <Players />
        <p role="alert" style={{ color: "red", textAlign: "center" }}>
          {error || "Player not Found"}
        </p>
      </>
    );
  }

  const { user, status } = data;
  console.log(user);
  return (
    <Box sx={{ flexGrow: 1 }}>
      <Grid container spacing={2} sx={{ justifyContent: "center" }}>
        <Grid sx={{ width: "800px" }}>
          <PlayerProfileCard user={user} status={status} />
        </Grid>
        <Grid>
          <PlayerModeList user={user} />
        </Grid>
      </Grid>
    </Box>
  );
}
