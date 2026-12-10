import { describe, expect, it } from "vitest";
import { ChessBoard, ChessMoves } from "../src/types/ChessBoardTypes";

describe("ChessBoard doMove/undoMove", () => {
  it("applies and undoes a simple game", () => {
    const board = new ChessBoard();
    const pgn = "1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O";
    const moves = new ChessMoves(pgn).moves;
    const snapshots: string[] = [];
    const snap = () => JSON.stringify(board.state);

    snapshots.push(snap());
    for (const m of moves) {
      board.doMove(m);
      snapshots.push(snap());
    }
    // after last move black castled kingside
    expect(board.state.E8.kind).toBeNull();
    expect(board.state.G8.kind).toBe("K");
    expect(board.state.F8.kind).toBe("R");
    expect(board.state.H8.kind).toBeNull();

    // undo in reverse
    for (let i = moves.length - 1; i >= 0; i--) {
      board.undoMove(moves[i]);
      expect(JSON.stringify(board.state)).toBe(snapshots[i]);
    }

    // back to initial
    const fresh = new ChessBoard();
    expect(JSON.stringify(board.state)).toBe(JSON.stringify(fresh.state));
  });

  it("handles en passant and promotion undo", () => {
    // en passant
    const board2 = new ChessBoard();
    const epMoves = new ChessMoves("1. e4 a6 2. e5 d5 3. exd6").moves;
    const start = JSON.stringify(board2.state);
    for (const m of epMoves) board2.doMove(m);
    expect(board2.state.D6.kind).toBe("P");
    expect(board2.state.D5.kind).toBeNull(); // captured pawn removed
    board2.undoMove(epMoves[epMoves.length - 1]);
    expect(board2.state.D5.kind).toBe("P");
    expect(board2.state.D5.white).toBe(false);
    expect(board2.state.E5.kind).toBe("P");
    expect(board2.state.E5.white).toBe(true);
    expect(board2.state.D6.kind).toBeNull();
    // undo remaining moves restores start
    for (let i = epMoves.length - 2; i >= 0; i--) board2.undoMove(epMoves[i]);
    expect(JSON.stringify(board2.state)).toBe(start);

    // promotion (with captures/check)
    const board = new ChessBoard();
    const pgn = "1. e4 d5 2. exd5 c6 3. dxc6 Nf6 4. cxb7 e5 5. bxa8=Q e4 6. Qxb8 e3 7. Qxc8 e2 8. Qxd8+ Kxd8";
    const promoMoves = new ChessMoves(pgn).moves;
    const beforePromo = JSON.stringify(board.state);
    for (const m of promoMoves) board.doMove(m);
    for (let i = promoMoves.length - 1; i >= 0; i--) board.undoMove(promoMoves[i]);
    expect(JSON.stringify(board.state)).toBe(beforePromo);
  });
});
