import { Card, CardContent, Stack, Typography } from "@mui/material";
import { CORE_GAMES, PUZZLE_MODES } from "../../constants/playerModes";
import type { LichessUserResponse } from "../../types/player";

interface PlayerModeListProps {
  user: LichessUserResponse;
}

function PlayerModeList({ user }: PlayerModeListProps) {
  return (
    <Stack spacing={1.5}>
      {CORE_GAMES.map((mode) => {
        const perf = user.perfs?.[mode];
        const games = perf?.games ?? 0;
        const rank = perf?.rank ?? 0;


        return (
          <Card key={mode}>
            <CardContent>
              <Typography variant="h6" component="h2">
                {mode.toLocaleUpperCase()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Games: {games}
                {games > 0 ? ` | Rating: ${perf?.rating}` : null}
                {perf && (
                  <Typography
                    component="span"
                    variant="inherit"
                    sx={{
                      color: perf.prog > 0 ? "success.main" : "error.main",
                    }}
                  >
                    {perf.prog > 0 ? ` +${perf.prog}` : perf.prog < 0 ? ` ${perf.prog}` : ""}
                  </Typography>
                )}
              </Typography>
              {rank > 0 && (
                <Typography variant="body2">Rank: {rank}</Typography>
              )}
            </CardContent>
          </Card>
        );
      })}

      {PUZZLE_MODES.map((mode) => {
        const perf = user.perfs?.[mode];
        const runs = perf?.runs ?? 0;
        if (!perf) return

        return (
          <Card key={mode}>
            <CardContent>
              <Typography variant="h6" component="h2">
                {mode.toLocaleUpperCase()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Runs: {runs}
                {runs > 0 ? ` | Score: ${perf?.score}` : null}
              </Typography>
            </CardContent>
          </Card>
        );
      })}
    </Stack>
  );
}

export default PlayerModeList;
