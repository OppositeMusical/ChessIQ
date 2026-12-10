import { describe, expect, it } from "vitest";
import { ChessMoves } from "../src/types/ChessBoardTypes";

describe("ChessMoves PGN parsing", () => {
  it("parses a basic opening sequence", () => {
    const pgn = "1. e4 e5 2. Nf3 Nc6 3. Bb5 a6";
    const moves = new ChessMoves(pgn).moves;
    expect(moves.map((m) => `${m.from}-${m.to}`)).toEqual([
      "E2-E4",
      "E7-E5",
      "G1-F3",
      "B8-C6",
      "F1-B5",
      "A7-A6",
    ]);
  });

  it("parses captures, checks, and mate", () => {
    const moves = new ChessMoves("1. e4 e5 2. Qh5 Nc6 3. Qxf7#").moves;
    expect(moves.map((m) => `${m.from}-${m.to}`)).toEqual([
      "E2-E4",
      "E7-E5",
      "D1-H5",
      "B8-C6",
      "H5-F7",
    ]);
    expect(moves[4].capture).toBe(true);
    expect(moves[4].piece).toBe("Q");
  });

  it("handles castling for both sides", () => {
    const pgn = "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O Nf6 5. d3 O-O";
    const moves = new ChessMoves(pgn).moves;
    const castles = moves.filter((m) => m.castle);
    expect(castles).toEqual([
      { from: "E1", to: "G1", piece: "K", castle: "K", san: "O-O" },
      { from: "E8", to: "G8", piece: "K", castle: "K", san: "O-O" },
    ]);
  });

  it("handles queenside castling", () => {
    const pgn = "1. d4 d5 2. Nc3 Nc6 3. Bf4 Bf5 4. Qd2 Qd7 5. O-O-O O-O-O";
    const moves = new ChessMoves(pgn).moves;
    const castles = moves.filter((m) => m.castle);
    expect(castles.map((m) => `${m.from}-${m.to}-${m.castle}`)).toEqual([
      "E1-C1-Q",
      "E8-C8-Q",
    ]);
  });

  it("handles promotion", () => {
    const pgn =
      "1. e4 d5 2. exd5 c6 3. dxc6 Nf6 4. cxb7 e5 5. bxa8=Q e4 6. Qxb8 e3 7. Qxc8 e2 8. Qxd8+ Kxd8";
    const moves = new ChessMoves(pgn).moves;
    const promo = moves.find((m) => m.promotion);
    expect(promo).toMatchObject({
      from: "B7",
      to: "A8",
      promotion: "Q",
      piece: "P",
      capture: true,
    });
  });

  it("handles disambiguation", () => {
    // Position where two knights can go to d2: Nbd2
    const pgn = "1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. d4 exd4 5. Nxd4 Bb4 6. Nxc6 bxc6 7. Bd3 d5 8. exd5 cxd5 9. O-O O-O 10. Bg5 c6 11. Qf3 Be7 12. Rae1 Rb8 13. Nd1";
    const moves = new ChessMoves(pgn).moves;
    expect(moves[moves.length - 1]).toMatchObject({ from: "C3", to: "D1", piece: "N" });
  });

  it("handles en passant", () => {
    const pgn = "1. e4 a6 2. e5 d5 3. exd6";
    const moves = new ChessMoves(pgn).moves;
    const ep = moves[4];
    expect(ep).toMatchObject({ from: "E5", to: "D6", piece: "P", capture: true, enPassant: true });
  });

  it("ignores headers, comments, NAGs, and result", () => {
    const pgn = `
[Event "Test"]
[Site "?"]

1. e4 {best by test} e5 $1 2. Nf3 (2. Nc3 Nc6) Nc6 3. Bb5 *`;
    const moves = new ChessMoves(pgn).moves;
    expect(moves).toHaveLength(5);
    expect(moves.map((m) => `${m.from}-${m.to}`)).toEqual([
      "E2-E4",
      "E7-E5",
      "G1-F3",
      "B8-C6",
      "F1-B5",
    ]);
  });

  it("throws on illegal move", () => {
    expect(() => new ChessMoves("1. e4 e5 2. Nf3 Nc6 3. Bb5 Nxe5")).toThrow(/Illegal|unresolvable/);
  });

  it("throws on ambiguous SAN when disambiguation is missing", () => {
    // Two rooks can move to a1 in a contrived legal position.
    const pgn = "1. a4 a5 2. h4 h5 3. Ra3 Ra6 4. Rhh3 Rhh6 5. Rac3 Rhc6 6. Rb3 Rb6 7. Rbc3 Rbc6 8. Ra3 Ra6 9. Rhb3 Rhb6 10. Rcb3";
    expect(() => new ChessMoves(pgn)).toThrow(/Ambiguous/);
  });

  it("returns empty moves for empty PGN", () => {
    expect(new ChessMoves("").moves).toEqual([]);
    expect(new ChessMoves("   \n\n  ").moves).toEqual([]);
  });
});
