import { Fragment } from "react";
import { Link as RouterLink } from "react-router-dom";

import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Link,
  List,
  ListItem,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";

import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import ExtensionIcon from "@mui/icons-material/Extension";
import HistoryIcon from "@mui/icons-material/History";

import { useAsync } from "../../hooks/useAsync";

import { fetchPlayerActivity } from "../../services/playerService";

import { ErrorState } from "../common/ErrorState";

import type {
  ActivityScore,
  ActivityFollowers,
  PlayerActivity,
} from "../../types/player";

import {
  formatActivityDate,
  formatGameMode,
  pluralize,
} from "../../utils/activityUtils";

interface RecentActivitiesCardProps {
  username: string;
}

export function RecentActivitiesCard({ username }: RecentActivitiesCardProps) {
  const activity = useAsync(`activity|${username}`, () =>
    fetchPlayerActivity(username),
  );

  const activities =
    activity.status === "success"
      ? activity.data
          .filter(
            (day) =>
              Object.keys(day.games ?? {}).length > 0 ||
              day.puzzles?.score ||
              day.follows?.in,
          )
          .sort((a, b) => b.interval.start - a.interval.start)
      : [];

  return (
    <Card variant="outlined">
      <CardHeader
        avatar={<HistoryIcon color="primary" />}
        title="Recent Activities"
      />

      <Divider />

      <CardContent>
        {activity.status === "loading" && (
          <Stack spacing={2}>
            <Skeleton variant="rounded" height={100} />
            <Skeleton variant="rounded" height={100} />
            <Skeleton variant="rounded" height={100} />
          </Stack>
        )}

        {activity.status === "error" && (
          // Epic 10 (US-57): "Try again", disabled while Lichess is rate-limiting us.
          <ErrorState message={activity.error} onRetry={activity.reload} />
        )}

        {activity.status === "success" && activities.length === 0 && (
          <Typography color="text.secondary">
            No recent activities available.
          </Typography>
        )}

        {activity.status === "success" && (
          <List disablePadding>
            {activities.map((day, index) => (
              <Fragment key={day.interval.start}>
                {index > 0 && <Divider component="li" />}

                <ActivityDay activity={day} />
              </Fragment>
            ))}
          </List>
        )}
      </CardContent>
    </Card>
  );
}

interface ActivityDayProps {
  activity: PlayerActivity;
}

function ActivityDay({ activity }: ActivityDayProps) {
  return (
    <ListItem
      disableGutters
      sx={{
        py: 2,
        alignItems: "flex-start",
      }}
    >
      <Stack spacing={1.5} sx={{ width: "100%" }}>
        {/* Activity date */}

        <Typography variant="h6" component="h3" sx={{ fontWeight: 600 }}>
          {formatActivityDate(activity.interval.start)}
        </Typography>

        {/* Games played */}

        {activity.games &&
          Object.entries(activity.games).map(([mode, score]) => (
            <ScoreActivity key={mode} mode={mode} score={score} />
          ))}

        {/* Puzzles */}

        {activity.puzzles?.score && (
          <ScoreActivity score={activity.puzzles.score} isPuzzle />
        )}

        {/* New followers */}

        {activity.follows?.in && (
          <FollowerActivity followers={activity.follows.in} />
        )}
      </Stack>
    </ListItem>
  );
}

interface ScoreActivityProps {
  score: ActivityScore;
  mode?: string;
  isPuzzle?: boolean;
}

function ScoreActivity({ score, mode, isPuzzle = false }: ScoreActivityProps) {
  const { win, loss, draw, rp } = score;

  const total = win + loss + draw;

  const ratingChange = rp ? rp.after - rp.before : 0;

  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start" }}>
      {/* Activity icon */}

      {isPuzzle ? (
        <ExtensionIcon fontSize="small" color="action" />
      ) : (
        <SportsEsportsIcon fontSize="small" color="action" />
      )}

      <Stack
        direction="row"
        useFlexGap
        spacing={1.5}
        sx={{
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        {/* Activity description */}

        <Typography variant="body2">
          {isPuzzle ? (
            <>
              Attempted <strong>{total}</strong> tactical{" "}
              {pluralize(total, "puzzle")}
            </>
          ) : (
            <>
              Played <strong>{total}</strong> {formatGameMode(mode ?? "")}{" "}
              {pluralize(total, "game")}
            </>
          )}
        </Typography>

        {/* Rating and rating change */}

        {rp && (
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {rp.after}{" "}
            <Box
              component="span"
              sx={{
                color:
                  ratingChange > 0
                    ? "success.main"
                    : ratingChange < 0
                      ? "error.main"
                      : "text.secondary",
              }}
            >
              {ratingChange > 0 ? "+" : ""}
              {ratingChange}
            </Box>
          </Typography>
        )}

        {/* Game results */}

        {win > 0 && (
          <Typography variant="body2" color="success.main">
            <strong>{win}</strong> {pluralize(win, "win")}
          </Typography>
        )}

        {loss > 0 && (
          <Typography variant="body2" color="error.main">
            <strong>{loss}</strong> {pluralize(loss, "loss", "losses")}
          </Typography>
        )}

        {draw > 0 && (
          <Typography variant="body2" color="text.secondary">
            <strong>{draw}</strong> {pluralize(draw, "draw")}
          </Typography>
        )}
      </Stack>
    </Stack>
  );
}

interface FollowerActivityProps {
  followers: ActivityFollowers;
}

function FollowerActivity({ followers }: FollowerActivityProps) {
  const { ids, nb } = followers;

  const totalFollowers = nb ?? ids.length;

  const remainingFollowers = totalFollowers - ids.length;

  if (totalFollowers === 0) {
    return null;
  }

  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start" }}>
      <PeopleAltIcon fontSize="small" color="action" />

      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2">
          Gained <strong>{totalFollowers}</strong> new{" "}
          {pluralize(totalFollowers, "follower")}
        </Typography>

        <Typography
          variant="body2"
          sx={{
            mt: 0.5,
            lineHeight: 1.8,
            overflowWrap: "anywhere",
          }}
        >
          {ids.map((id, index) => (
            <Fragment key={id}>
              {index > 0 && ", "}

              <Link
                component={RouterLink}
                to={`/players/${id}`}
                underline="hover"
              >
                {id}
              </Link>
            </Fragment>
          ))}

          {remainingFollowers > 0 && (
            <Box component="span" sx={{ color: "text.secondary" }}>
              {" "}
              and {remainingFollowers} more
            </Box>
          )}
        </Typography>
      </Box>
    </Stack>
  );
}
