import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { validateUsername } from "../../services/playerService";

interface PlayerSearchFormProps {
  initialValue?: string;
}

export function PlayerSearchForm({ initialValue = "" }: PlayerSearchFormProps) {
  const [username, setUsername] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationError = validateUsername(username);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    navigate(`/players/${encodeURIComponent(username.trim())}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        textAlign: "center",
      }}
    >
      <label htmlFor="lichess-username-input">Search Lichess Player</label>
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          marginTop: "0.25rem",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <input
          id="lichess-username-input"
          type="text"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            if (error) setError(null);
          }}
          placeholder="e.g. gek76, wilbrck"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "username-error" : undefined}
        />

        <button type="submit">Search</button>
      </div>
      {error && (
        <p
          id="username-error"
          role="alert"
          style={{ color: "red", marginTop: "0.5rem" }}
        >
          {error}
        </p>
      )}
    </form>
  );
}
