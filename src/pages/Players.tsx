import { PlayerSearchForm } from "../components/players/PlayerSearchForm";

export function Players() {
  return (
    <main
      style={{
        maxWidth: 640,
        margin: "2rem auto",
        padding: "0 1rem",
        textAlign: "center",
      }}
    >
      <h1>Player Search</h1>
      <p>
        Look up any public Lichess player to view ratings, records, and status.
      </p>
      <PlayerSearchForm />
    </main>
  );
}
