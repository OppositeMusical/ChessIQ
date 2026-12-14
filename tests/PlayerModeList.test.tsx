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

describe("PlayerModeList", () => {
  it("shows every supported game and puzzle mode", () => {
    render(<PlayerModeList user={player} />);

    expect(
      screen
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual([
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
      "STORM",
      "RACER",
      "STREAK",
    ]);
  });

  it("uses zero games and runs when performance data is missing", () => {
    render(<PlayerModeList user={player} />);

    expect(screen.getAllByText("Games: 0")).toHaveLength(15);
    expect(screen.getAllByText("Runs: 0")).toHaveLength(3);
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

  it.each([-12, 0])("shows progress %i after the rating without adding a plus sign", (prog) => {
    const performance = { ...blitz, prog };
    // Lichess JSON allows numeric progress beyond the local type's literal 19.
    render(
      <PlayerModeList
        user={{
          ...player,
          perfs: { blitz: performance as PerfStat },
        }}
      />,
    );

    expect(screen.getByText(/Rating: 1900/).textContent).toBe(
      `Games: 24 | Rating: 1900 ${prog}`,
    );
    expect(screen.getByText(/Rank: 42/).textContent).toBe("Rank: 42");
  });

  it("shows progress after a provisional rating without a rank", () => {
    render(
      <PlayerModeList
        user={{
          ...player,
          perfs: { blitz: { ...blitz, prov: true } },
        }}
      />,
    );

    expect(screen.getByText(/Rating: 1900/).textContent).toBe(
      "Games: 24 | Rating: 1900 +19",
    );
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

    expect(screen.getAllByText("Runs: 0")).toHaveLength(3);
    expect(screen.queryByText(/Score:/)).toBeNull();
  });
});
