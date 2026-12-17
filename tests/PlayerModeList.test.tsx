import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import PlayerModeList from "../src/components/players/PlayerModeList";
import type { LichessUserResponse, PerfStat } from "../src/types/player";

const player: LichessUserResponse = {
  id: "playerone",
  username: "PlayerOne",
};

const blitz: PerfStat = {
  games: 24,
  rating: 1900,
  rd: 45,
  prog: 19,
  rank: 42,
};

// CORE_GAMES, in the order the list shows them. These always get a card, even with
// no games ("puzzle" is one of them: it has games and a rating like the others).
const GAME_MODE_HEADINGS = [
  "BULLET",
  "BLITZ",
  "RAPID",
  "CLASSICAL",
  "ULTRABULLET",
  "CORRESPONDENCE",
  "CHESS960",
  "ATOMIC",
  "RACINGKINGS",
  "KINGOFTHEHILL",
  "THREECHECK",
  "ANTICHESS",
  "CRAZYHOUSE",
  "HORDE",
  "PUZZLE",
];

const headings = () =>
  screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);

describe("PlayerModeList", () => {
  it("always shows every game mode, but leaves out puzzle modes with no data", () => {
    render(<PlayerModeList user={player} />);

    // No storm, racer or streak data, so those cards are left out.
    expect(headings()).toEqual(GAME_MODE_HEADINGS);
  });

  it("shows storm, racer and streak after the game modes when Lichess has data", () => {
    render(
      <PlayerModeList
        user={{
          ...player,
          perfs: {
            storm: { runs: 1, score: 10 },
            racer: { runs: 1, score: 10 },
            streak: { runs: 1, score: 10 },
          },
        }}
      />,
    );

    expect(headings()).toEqual([...GAME_MODE_HEADINGS, "STORM", "RACER", "STREAK"]);
  });

  it("shows only the puzzle modes Lichess has data for", () => {
    render(<PlayerModeList user={{ ...player, perfs: { racer: { runs: 2, score: 24 } } }} />);

    expect(headings()).toEqual([...GAME_MODE_HEADINGS, "RACER"]);
  });

  it("uses zero games when performance data is missing", () => {
    render(<PlayerModeList user={player} />);

    expect(screen.getAllByText("Games: 0")).toHaveLength(15);
    expect(screen.queryByText(/Runs:/)).toBeNull();
    expect(screen.queryByText(/Rating:/)).toBeNull();
    expect(screen.queryByText(/Rank:/)).toBeNull();
    expect(screen.queryByText(/Score:/)).toBeNull();
  });

  it("shows positive progress after the rating and keeps the rank separate", () => {
    render(<PlayerModeList user={{ ...player, perfs: { blitz } }} />);

    expect(screen.getByText(/Rating: 1900/).textContent).toBe(
      "Games: 24 | Rating: 1900 +19",
    );
    expect(screen.getByText(/Rank: 42/).textContent).toBe("Rank: 42");
  });

  it("shows negative progress after the rating without adding a plus sign", () => {
    render(<PlayerModeList user={{ ...player, perfs: { blitz: { ...blitz, prog: -12 } } }} />);

    expect(screen.getByText(/Rating: 1900/).textContent).toBe(
      "Games: 24 | Rating: 1900 -12",
    );
    expect(screen.getByText(/Rank: 42/).textContent).toBe("Rank: 42");
  });

  it("shows no progress when it is 0", () => {
    render(<PlayerModeList user={{ ...player, perfs: { blitz: { ...blitz, prog: 0 } } }} />);

    // Nothing after the rating: a 0 used to appear here in red.
    expect(screen.getByText(/Rating: 1900/).textContent).toBe("Games: 24 | Rating: 1900");
  });

  it("shows progress after a provisional rating, and no rank when Lichess sends none", () => {
    // Lichess leaves the rank out for provisional ratings, so this fixture does too.
    const { rank: _rank, ...unranked } = blitz;
    render(
      <PlayerModeList
        user={{
          ...player,
          perfs: { blitz: { ...unranked, prov: true } },
        }}
      />,
    );

    expect(screen.getByText(/Rating: 1900/).textContent).toBe(
      "Games: 24 | Rating: 1900 +19",
    );
    expect(screen.queryByText(/Rank:/)).toBeNull();
  });

  it("shows no rank when it is 0", () => {
    render(<PlayerModeList user={{ ...player, perfs: { blitz: { ...blitz, rank: 0 } } }} />);

    expect(screen.queryByText(/Rank:/)).toBeNull();
  });

  it("does not show a rating for a mode with no games", () => {
    render(
      <PlayerModeList
        user={{
          ...player,
          perfs: { blitz: { ...blitz, games: 0, prov: true } },
        }}
      />,
    );

    expect(screen.getAllByText("Games: 0")).toHaveLength(15);
    expect(screen.queryByText(/Rating:/)).toBeNull();
  });

  it("shows run counts and scores for each played puzzle mode", () => {
    render(
      <PlayerModeList
        user={{
          ...player,
          perfs: {
            storm: { runs: 5, score: 32 },
            racer: { runs: 2, score: 24 },
            streak: { runs: 9, score: 48 },
          },
        }}
      />,
    );

    expect(screen.getByText("Runs: 5 | Score: 32")).toBeTruthy();
    expect(screen.getByText("Runs: 2 | Score: 24")).toBeTruthy();
    expect(screen.getByText("Runs: 9 | Score: 48")).toBeTruthy();
  });

  it("does not show a puzzle score when no runs have been played", () => {
    render(
      <PlayerModeList
        user={{
          ...player,
          perfs: { storm: { runs: 0, score: 32 } },
        }}
      />,
    );

    // Storm has data (0 runs), so it gets a card; racer and streak have none.
    expect(screen.getAllByText("Runs: 0")).toHaveLength(1);
    expect(screen.queryByText(/Score:/)).toBeNull();
  });
});
