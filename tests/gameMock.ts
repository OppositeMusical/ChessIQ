import type { LichessGame } from "../src/types/comparison";

/** A minimal exported Lichess game, with optional overrides. */
export function makeGame(overrides: Partial<LichessGame> = {}): LichessGame {
    return {
        id: "abcd1234",
        rated: true,
        variant: "standard",
        speed: "blitz",
        perf: "blitz",
        status: "mate",
        players: {
            white: { user: { id: "magnus", name: "Magnus" } },
            black: { user: { id: "hikaru", name: "Hikaru" } },
        },
        winner: "white",
        opening: { eco: "B90", name: "Sicilian Defense", ply: 10 },
        moves: "e4 e5 Nf3 Nc6",
        ...overrides,
    };
}
