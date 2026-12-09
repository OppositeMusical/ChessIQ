type ChessPieceKind = null | "P" | "N" | "B" | "R" | "Q" | "K";
type ChessRowId = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8";
type ChessColumnId = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H";
type ChessPiece = {
  kind: ChessPieceKind,
  original_column: ChessColumnId | null,
  white: boolean
};
type ChessCoordinate = `${ChessColumnId}${ChessRowId}`;
type ChessBoardState = Record<ChessCoordinate, ChessPiece>;

class ChessBoard {
  state: ChessBoardState;

  constructor() {
    this.state = {} as ChessBoardState;

    const columns = ["A", "B", "C", "D", "E", "F", "G", "H"] as const;
    const rows = ["1", "2", "3", "4", "5", "6", "7", "8"] as const;

    for (const column of columns) {
      for (const row of rows) {
        this.state[`${column}${row}`] = {
          kind: null,
          original_column: column,
          white: true
        }
      }
    }

    this.state.A1 = { kind: "R", original_column: "A", white: true };
    this.state.B1 = { kind: "N", original_column: "B", white: true };
    this.state.C1 = { kind: "B", original_column: "C", white: true };
    this.state.D1 = { kind: "Q", original_column: "D", white: true };
    this.state.E1 = { kind: "K", original_column: "E", white: true };
    this.state.F1 = { kind: "B", original_column: "F", white: true };
    this.state.G1 = { kind: "N", original_column: "G", white: true };
    this.state.H1 = { kind: "R", original_column: "H", white: true };

    this.state.A2 = { kind: "P", original_column: "A", white: true };
    this.state.B2 = { kind: "P", original_column: "B", white: true };
    this.state.C2 = { kind: "P", original_column: "C", white: true };
    this.state.D2 = { kind: "P", original_column: "D", white: true };
    this.state.E2 = { kind: "P", original_column: "E", white: true };
    this.state.F2 = { kind: "P", original_column: "F", white: true };
    this.state.G2 = { kind: "P", original_column: "G", white: true };
    this.state.H2 = { kind: "P", original_column: "H", white: true };

    this.state.A7 = { kind: "P", original_column: "A", white: false };
    this.state.B7 = { kind: "P", original_column: "B", white: false };
    this.state.C7 = { kind: "P", original_column: "C", white: false };
    this.state.D7 = { kind: "P", original_column: "D", white: false };
    this.state.E7 = { kind: "P", original_column: "E", white: false };
    this.state.F7 = { kind: "P", original_column: "F", white: false };
    this.state.G7 = { kind: "P", original_column: "G", white: false };
    this.state.H7 = { kind: "P", original_column: "H", white: false };

    this.state.A8 = { kind: "R", original_column: "A", white: false };
    this.state.B8 = { kind: "N", original_column: "B", white: false };
    this.state.C8 = { kind: "B", original_column: "C", white: false };
    this.state.D8 = { kind: "Q", original_column: "D", white: false };
    this.state.E8 = { kind: "K", original_column: "E", white: false };
    this.state.F8 = { kind: "B", original_column: "F", white: false };
    this.state.G8 = { kind: "N", original_column: "G", white: false };
    this.state.H8 = { kind: "R", original_column: "H", white: false };
  }

  getIcon(coordinate: ChessCoordinate): string {
    switch (this.state[coordinate].kind) {
      case "P": return this.state[coordinate].white ? "p" : "o";
      case "N": return this.state[coordinate].white ? "h" : "j";
      case "B": return this.state[coordinate].white ? "b" : "n";
      case "R": return this.state[coordinate].white ? "r" : "t";
      case "Q": return this.state[coordinate].white ? "q" : "w";
      case "K": return this.state[coordinate].white ? "k" : "l";
      default: return ".";
    }
  }
}

export { ChessBoard };
