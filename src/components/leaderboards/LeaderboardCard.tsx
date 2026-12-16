import {
  Box,
  Card,
  CardHeader,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemButton,
  Typography,
} from "@mui/material";

import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";

import { Link as RouterLink } from "react-router-dom";

import type { LeaderboardPlayer } from "../../types/leaderboard";

import { GAME_MODE_LABELS } from "../../constants/playerModes";

interface LeaderboardCardProps {
  mode: string;
  players: LeaderboardPlayer[];
}

export function LeaderboardCard({
  mode,
  players,
}: LeaderboardCardProps) {
  return (
    <Card
      variant="outlined"
      sx={{
        height: "100%",
        borderRadius: 3,
      }}
    >
      <CardHeader
        avatar={<EmojiEventsIcon color="primary" />}
        title={
          <Typography
            variant="h6"
            component="h2"
            sx={{ fontWeight: 600 }}
          >
            {GAME_MODE_LABELS[mode] ?? mode}
          </Typography>
        }
      />

      <Divider />

      <List disablePadding>
        {players.slice(0, 10).map((player, index) => (
          <LeaderboardRow
            key={player.id}
            player={player}
            mode={mode}
            rank={index + 1}
          />
        ))}
      </List>

      {players.length === 0 && (
        <Typography
          color="text.secondary"
          sx={{ p: 2 }}
        >
          No ranked players available.
        </Typography>
      )}
    </Card>
  );
}

interface LeaderboardRowProps {
  player: LeaderboardPlayer;
  mode: string;
  rank: number;
}

function LeaderboardRow({
  player,
  mode,
  rank,
}: LeaderboardRowProps) {
  const rating = player.perfs[mode]?.rating;

  return (
    <ListItem disablePadding>
      <ListItemButton
        component={RouterLink}
        to={`/players/${encodeURIComponent(player.username)}`}
        sx={{
          px: 2,
          py: 1.25,
          gap: 1,
          minHeight: 46,

          "&:hover": {
            bgcolor: "action.hover",
          },
        }}
      >
        {/* Player ranking */}

        <Typography
          variant="body2"
          sx={{
            width: 28,
            flexShrink: 0,
            textAlign: "center",
            fontWeight: 700,
            color: getRankColor(rank),
          }}
        >
          {rank}
        </Typography>

        {/* Player title and username */}

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.75,
            flexGrow: 1,
            minWidth: 0,
          }}
        >
          {player.title && (
            <Chip
              label={player.title}
              size="small"
              color="primary"
              variant="outlined"
              sx={{
                height: 21,
                fontSize: "0.7rem",
                fontWeight: 700,
                flexShrink: 0,
              }}
            />
          )}

          <Typography
            variant="body2"
            noWrap
            title={player.username}
            sx={{
              fontWeight: 500,
            }}
          >
            {player.username}
          </Typography>
        </Box>

        {/* Player rating */}

        <Typography
          variant="body2"
          sx={{
            fontWeight: 700,
            flexShrink: 0,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {rating ?? "—"}
        </Typography>
      </ListItemButton>
    </ListItem>
  );
}

function getRankColor(rank: number): string {
  switch (rank) {
    case 1:
      return "#D4AF37"; // Gold

    case 2:
      return "#9CA3AF"; // Silver

    case 3:
      return "#CD7F32"; // Bronze

    default:
      return "text.secondary";
  }
}