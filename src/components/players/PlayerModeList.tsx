import { CORE_GAMES, PUZZLE_MODES } from "../../constants/playerModes";
import type { LichessUserResponse } from "../../types/player";

interface PlayerModeListProps {
  user: LichessUserResponse;
}

function PlayerModeList({ user }: PlayerModeListProps) {
  return (
    <div className="player-profile-stats" style={{ maxWidth: "300px" }}>
      {CORE_GAMES.map((mode) => {
        const perf = user.perfs?.[mode];

        if (!perf)
          return (
            <div className="card" key={mode}>
              <div className="card-body">
                <h4 className="card-title">{mode.toLocaleUpperCase()}</h4>
                <p className="card-text">Games: 0</p>
              </div>
            </div>
          );

        return (
          <div className="card" key={mode}>
            <div className="card-body">
              <h4 className="card-title">{mode.toLocaleUpperCase()}</h4>
              <p className="card-text">
                Games: {perf?.games}
                {perf?.games === 0 ? null : ` | Rating: ${perf?.rating}`}
              </p>
              {!perf?.prov && (
                <small>
                  Rank: {perf?.rank}
                  {(perf?.prog ?? 0) > 0 ? (
                    <span style={{ color: "green" }}> +{perf?.prog}</span>
                  ) : (
                    <span style={{ color: "red" }}> {perf?.prog}</span>
                  )}
                </small>
              )}
            </div>
          </div>
        );
      })}

      {PUZZLE_MODES.map((mode) => {
        const perf = user.perfs?.[mode];
        if (!perf)
          return (
            <div className="card" key={mode}>
              <div className="card-body">
                <h4 className="card-title">{mode.toLocaleUpperCase()}</h4>
                <p className="card-text">Runs: 0</p>
              </div>
            </div>
          );

        return (
          <div className="card" key={mode}>
            <div className="card-body">
              <h4 className="card-title">{mode.toLocaleUpperCase()}</h4>
              <p className="card-text">
                Runs: {perf?.runs}
                {perf?.runs === 0 ? null : ` | Score: ${perf?.score}`}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default PlayerModeList;
