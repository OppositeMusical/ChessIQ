import { Box, Card, CardContent, Stack, Typography } from "@mui/material";
import type { LichessUserResponse, PlayerStatus } from "../../types/player";
import { formatDate, formatTimeAgo } from "../../utils/FormatDate";

interface PlayerProfileCardProps {
  user: LichessUserResponse;
  status: PlayerStatus;
}

export function PlayerProfileCard({ user, status }: PlayerProfileCardProps) {
  const count = user.count;

  return (
    <Card variant="outlined" sx={{ textAlign: "left" }}>
      <CardContent>
        <Stack spacing={2}>
          <Stack spacing={0.5}>
            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              sx={{ alignItems: "center", flexWrap: "wrap" }}
            >
              <Typography variant="h5" component="h1">
                {user.title && (
                  <Box component="span" sx={{ mr: 1, color: "warning.main" }}>
                    {user.title}
                  </Box>
                )}
                {user.username}
              </Typography>
              {user.profile?.flag && (
                <Box
                  component="img"
                  src={`https://flagcdn.com/w40/${user.profile.flag.toLowerCase()}.png`}
                  alt={`${user.profile.flag} flag`}
                  sx={{ width: 40, height: "auto" }}
                />
              )}
            </Stack>
            <Typography variant="body2" color="text.secondary">
              {status.isOnline ? "Online" : "Offline"}{" "}
              {status.isPlaying ? "In Game" : "Not Playing"}
            </Typography>
          </Stack>
          {user.profile?.bio && (
            <Stack spacing={0.5}>
              <Typography variant="h6" component="h2">
                Bio
              </Typography>
              <Typography variant="body2">{user.profile.bio}</Typography>
            </Stack>
          )}
          <Stack spacing={0.5}>
            <Typography variant="h6" component="h2">
              Games
            </Typography>
            <Typography variant="body2">
              All: {count?.all} | Rated: {count?.rated} | Wins: {count?.win} |
              Loss: {count?.loss} | Draw: {count?.draw}
            </Typography>
          </Stack>
          <Typography variant="caption" color="text.secondary">
            {user.createdAt && (
              <>
                {"Member Since: "}
                {formatDate(new Date(user.createdAt))}
              </>
            )}
            {user.seenAt && (
              <>
                {user.createdAt ? " | Last Seen: " : "Last Seen: "}
                {formatTimeAgo(new Date(user.seenAt))}
                {" ago"}
              </>
            )}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}
