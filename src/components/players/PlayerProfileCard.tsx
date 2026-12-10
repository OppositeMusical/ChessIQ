import type { LichessUserResponse, PlayerStatus } from "../../types/player";
import { formatDate, formatTimeAgo } from "../../utils/FormatDate";

interface PlayerProfileCardProps {
  user: LichessUserResponse;
  status: PlayerStatus;
}

export function PlayerProfileCard({ user, status }: PlayerProfileCardProps) {
  const count = user.count;

  return (
    <div className="card-group player-profile-main">
      <div className="card">
        <div className="card-body" style={{ textAlign: "left" }}>
          <h4 className="card-title">
            {user.title && (
              <span style={{ marginRight: "8px", color: "gold" }}>
                {user.title}
              </span>
            )}

            {user.username}
            {user.profile?.flag && (
              <img
                src={`https://flagcdn.com/w40/${user.profile?.flag.toLowerCase()}.png`}
                alt={`${user.profile?.flag} flag`}
                style={{ marginLeft: "8px" }}
              />
            )}
          </h4>

          <p className="card-subtitle fg-3">
            {status.isOnline ? "Online" : "Offline"}{" "}
            {status.isPlaying ? "In Game" : "Not Playing"}
          </p>
          {user.profile?.bio && (
            <>
              <h4 className="card-title">Bio</h4>
              <p className="card-text">{user.profile?.bio}</p>
            </>
          )}
          <h4>Games:</h4>
          <p>
            All: {count?.all} | Rated: {count?.rated} | Wins: {count?.win} |
            Loss: {count?.loss} | Draw: {count?.draw}
          </p>
          <p className="card-text">
            {user.createdAt && (
              <small className="fg-2">
                {"Member Since: "}
                {formatDate(new Date(user.createdAt))}
              </small>
            )}
            {user.seenAt && (
              <small className="fg-2">
                {" | Last Seen: "}
                {formatTimeAgo(new Date(user.seenAt))}
                {" ago"}
              </small>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
