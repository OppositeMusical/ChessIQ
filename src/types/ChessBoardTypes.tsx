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

type ChessMove = {
  from: ChessCoordinate,
  to: ChessCoordinate,
  promotion?: Exclude<ChessPieceKind, null | "P" | "K">,
  piece?: Exclude<ChessPieceKind, null>,
  capture?: boolean,
  castle?: "K" | "Q",
  san?: string,
  enPassant?: boolean,
  capturedPiece?: ChessPiece;
  capturedSquare?: ChessCoordinate;
};

type CastlingRights = {
  K: boolean;
  Q: boolean;
  k: boolean;
  q: boolean;
};

type ParsedSan = {
  san: string;
  castle?: "K" | "Q";
  piece: Exclude<ChessPieceKind, null>;
  to: ChessCoordinate;
  fromFile?: ChessColumnId;
  fromRank?: ChessRowId;
  capture: boolean;
  promotion?: Exclude<ChessPieceKind, null | "P" | "K">;
};

const COLUMNS: ChessColumnId[] = ["A", "B", "C", "D", "E", "F", "G", "H"];
const ROWS: ChessRowId[] = ["1", "2", "3", "4", "5", "6", "7", "8"];

function coord(column: ChessColumnId, row: ChessRowId): ChessCoordinate {
  return `${column}${row}` as ChessCoordinate;
}

function colIndex(c: ChessColumnId): number {
  return COLUMNS.indexOf(c);
}

function rowIndex(r: ChessRowId): number {
  return ROWS.indexOf(r);
}

function cloneState(state: ChessBoardState): ChessBoardState {
  const next = {} as ChessBoardState;
  for (const c of COLUMNS) {
    for (const r of ROWS) {
      const k = coord(c, r);
      const p = state[k];
      next[k] = { kind: p.kind, original_column: p.original_column, white: p.white };
    }
  }
  return next;
}

function initialState(): ChessBoardState {
  const state = {} as ChessBoardState;
  for (const c of COLUMNS) {
    for (const r of ROWS) {
      state[coord(c, r)] = { kind: null, original_column: c, white: true };
    }
  }
  state.A1 = { kind: "R", original_column: "A", white: true };
  state.B1 = { kind: "N", original_column: "B", white: true };
  state.C1 = { kind: "B", original_column: "C", white: true };
  state.D1 = { kind: "Q", original_column: "D", white: true };
  state.E1 = { kind: "K", original_column: "E", white: true };
  state.F1 = { kind: "B", original_column: "F", white: true };
  state.G1 = { kind: "N", original_column: "G", white: true };
  state.H1 = { kind: "R", original_column: "H", white: true };
  state.A2 = { kind: "P", original_column: "A", white: true };
  state.B2 = { kind: "P", original_column: "B", white: true };
  state.C2 = { kind: "P", original_column: "C", white: true };
  state.D2 = { kind: "P", original_column: "D", white: true };
  state.E2 = { kind: "P", original_column: "E", white: true };
  state.F2 = { kind: "P", original_column: "F", white: true };
  state.G2 = { kind: "P", original_column: "G", white: true };
  state.H2 = { kind: "P", original_column: "H", white: true };
  state.A7 = { kind: "P", original_column: "A", white: false };
  state.B7 = { kind: "P", original_column: "B", white: false };
  state.C7 = { kind: "P", original_column: "C", white: false };
  state.D7 = { kind: "P", original_column: "D", white: false };
  state.E7 = { kind: "P", original_column: "E", white: false };
  state.F7 = { kind: "P", original_column: "F", white: false };
  state.G7 = { kind: "P", original_column: "G", white: false };
  state.H7 = { kind: "P", original_column: "H", white: false };
  state.A8 = { kind: "R", original_column: "A", white: false };
  state.B8 = { kind: "N", original_column: "B", white: false };
  state.C8 = { kind: "B", original_column: "C", white: false };
  state.D8 = { kind: "Q", original_column: "D", white: false };
  state.E8 = { kind: "K", original_column: "E", white: false };
  state.F8 = { kind: "B", original_column: "F", white: false };
  state.G8 = { kind: "N", original_column: "G", white: false };
  state.H8 = { kind: "R", original_column: "H", white: false };
  return state;
}

function emptySquare(original_column: ChessColumnId | null = null): ChessPiece {
  return { kind: null, original_column, white: true };
}

function stripPgn(pgn: string): string {
  let s = pgn.replace(/^\uFEFF/, "");
  // Remove headers
  s = s.replace(/^\s*\[[^\]]*\]\s*$/gm, " ");
  // Remove line comments ; ...
  s = s.replace(/;[^\n\r]*/g, " ");
  // Remove block comments and variations with nesting
  s = removeNested(s, "{", "}");
  s = removeNested(s, "(", ")");
  // Remove NAGs
  s = s.replace(/\$\d+/g, " ");
  // Normalize whitespace
  s = s.replace(/\s+/g, " ").trim();
  return s;
}

function removeNested(input: string, open: string, close: string): string {
  let out = "";
  let depth = 0;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === open) {
      depth++;
      continue;
    }
    if (ch === close) {
      if (depth > 0) depth--;
      continue;
    }
    if (depth === 0) out += ch;
  }
  return out;
}

function tokenizeMoves(clean: string): string[] {
  if (!clean) return [];
  const raw = clean.split(/\s+/).filter(Boolean);
  const tokens: string[] = [];
  for (const token of raw) {
    if (/^(1-0|0-1|1\/2-1\/2|\*)$/.test(token)) continue;
    if (/^\d+\.(\.\.)?$/.test(token)) continue;
    if (/^\d+\.$/.test(token)) continue;
    if (/^\.\.\.$/.test(token)) continue;
    if (/^e\.p\.?$/i.test(token)) continue;
    // Some PGNs glue move number to token like "1.e4"
    const m = token.match(/^\d+\.(\.\.)?(.*)$/);
    if (m) {
      const rest = m[2];
      if (!rest) continue;
      if (/^(1-0|0-1|1\/2-1\/2|\*)$/.test(rest)) continue;
      tokens.push(rest);
      continue;
    }
    tokens.push(token);
  }
  return tokens;
}

function parseSan(token: string): ParsedSan {
  const san = token.trim();
  if (!san) throw new Error("Empty SAN token");
  if (san === "O-O" || san === "0-0") {
    return { san, castle: "K", piece: "K", to: "G1" as ChessCoordinate, capture: false }; // placeholder to; resolved by side
  }
  if (san === "O-O-O" || san === "0-0-0") {
    return { san, castle: "Q", piece: "K", to: "C1" as ChessCoordinate, capture: false };
  }

  let s = san;
  // strip annotations like ! ? + # and e.p.
  s = s.replace(/[!?+#]+/g, "");
  s = s.replace(/\s*e\.p\.$/i, "");
  if (!s) throw new Error(`Invalid SAN token: ${token}`);

  let promotion: ParsedSan["promotion"];
  const promoMatch = s.match(/(?:=|\()([QRBN])\)?$/);
  if (promoMatch) {
    promotion = promoMatch[1] as ParsedSan["promotion"];
    s = s.slice(0, promoMatch.index);
  } else {
    const promoMatch2 = s.match(/([a-h][18])([QRBN])$/);
    if (promoMatch2) {
      promotion = promoMatch2[2] as ParsedSan["promotion"];
      s = s.slice(0, -1);
    }
  }

  // destination square is last two chars
  if (s.length < 2) throw new Error(`Invalid SAN token: ${token}`);
  const destFileRaw = s[s.length - 2];
  const destRankRaw = s[s.length - 1];
  if (!/[a-hA-H]/.test(destFileRaw) || !/[1-8]/.test(destRankRaw)) {
    throw new Error(`Invalid SAN destination in token: ${token}`);
  }
  const to = coord(destFileRaw.toUpperCase() as ChessColumnId, destRankRaw as ChessRowId);
  let core = s.slice(0, -2);

  let piece: Exclude<ChessPieceKind, null> = "P";
  if (core.length > 0 && /^[KQRBN]$/.test(core[0])) {
    piece = core[0] as Exclude<ChessPieceKind, null>;
    core = core.slice(1);
  }

  let capture = false;
  if (core.includes("x")) {
    capture = true;
    core = core.replace(/x/g, "");
  }

  let fromFile: ChessColumnId | undefined;
  let fromRank: ChessRowId | undefined;
  if (core.length === 1) {
    if (/[a-hA-H]/.test(core)) fromFile = core.toUpperCase() as ChessColumnId;
    else if (/[1-8]/.test(core)) fromRank = core as ChessRowId;
    else throw new Error(`Invalid SAN disambiguation in token: ${token}`);
  } else if (core.length === 2) {
    if (!/[a-hA-H]/.test(core[0]) || !/[1-8]/.test(core[1])) {
      throw new Error(`Invalid SAN disambiguation in token: ${token}`);
    }
    fromFile = core[0].toUpperCase() as ChessColumnId;
    fromRank = core[1] as ChessRowId;
  } else if (core.length > 2) {
    throw new Error(`Invalid SAN token: ${token}`);
  }

  if (piece === "P") {
    if (capture && !fromFile) {
      throw new Error(`Invalid pawn capture SAN (missing source file): ${token}`);
    }
    if (!capture && fromFile && !promotion && core.length > 0) {
      // allow rare disambiguation-like forms? keep permissive only when no ambiguity arises in resolver
    }
  } else {
    if (promotion) throw new Error(`Invalid promotion for piece move: ${token}`);
  }

  if (promotion && piece !== "P") throw new Error(`Invalid promotion for piece move: ${token}`);

  return { san, castle: undefined, piece, to, fromFile, fromRank, capture, promotion };
}

function findKing(state: ChessBoardState, white: boolean): ChessCoordinate {
  for (const c of COLUMNS) {
    for (const r of ROWS) {
      const sq = coord(c, r);
      const p = state[sq];
      if (p.kind === "K" && p.white === white) return sq;
    }
  }
  throw new Error(`Missing ${white ? "white" : "black"} king`);
}

function squareAt(file: number, rank: number): ChessCoordinate | null {
  if (file < 0 || file > 7 || rank < 0 || rank > 7) return null;
  return coord(COLUMNS[file], ROWS[rank]);
}

function isSquareAttacked(state: ChessBoardState, target: ChessCoordinate, byWhite: boolean): boolean {
  const tf = colIndex(target[0] as ChessColumnId);
  const tr = rowIndex(target[1] as ChessRowId);

  // Pawn attacks
  const pawnDir = byWhite ? 1 : -1;
  for (const df of [-1, 1]) {
    const sf = tf - df;
    const sr = tr - pawnDir;
    const sq = squareAt(sf, sr);
    if (!sq) continue;
    const p = state[sq];
    if (p.kind === "P" && p.white === byWhite) return true;
  }

  // Knights
  const knightDeltas = [
    [1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]
  ];
  for (const [df, dr] of knightDeltas) {
    const sq = squareAt(tf + df, tr + dr);
    if (!sq) continue;
    const p = state[sq];
    if (p.kind === "N" && p.white === byWhite) return true;
  }

  // King
  for (let df = -1; df <= 1; df++) {
    for (let dr = -1; dr <= 1; dr++) {
      if (df === 0 && dr === 0) continue;
      const sq = squareAt(tf + df, tr + dr);
      if (!sq) continue;
      const p = state[sq];
      if (p.kind === "K" && p.white === byWhite) return true;
    }
  }

  // Sliding pieces
  const dirs: Array<{ df: number; dr: number; kinds: Array<"B" | "R" | "Q"> }> = [
    { df: 1, dr: 1, kinds: ["B", "Q"] },
    { df: 1, dr: -1, kinds: ["B", "Q"] },
    { df: -1, dr: 1, kinds: ["B", "Q"] },
    { df: -1, dr: -1, kinds: ["B", "Q"] },
    { df: 1, dr: 0, kinds: ["R", "Q"] },
    { df: -1, dr: 0, kinds: ["R", "Q"] },
    { df: 0, dr: 1, kinds: ["R", "Q"] },
    { df: 0, dr: -1, kinds: ["R", "Q"] },
  ];
  for (const { df, dr, kinds } of dirs) {
    let f = tf + df;
    let r = tr + dr;
    while (f >= 0 && f <= 7 && r >= 0 && r <= 7) {
      const sq = squareAt(f, r)!;
      const p = state[sq];
      if (p.kind) {
        if (p.white === byWhite && kinds.includes(p.kind as any)) return true;
        break;
      }
      f += df;
      r += dr;
    }
  }

  return false;
}

function inCheck(state: ChessBoardState, white: boolean): boolean {
  const king = findKing(state, white);
  return isSquareAttacked(state, king, !white);
}

function applyMoveToState(
  state: ChessBoardState,
  move: ChessMove,
  movingWhite: boolean,
  castling: CastlingRights
): { state: ChessBoardState; castling: CastlingRights; enPassant: ChessCoordinate | null; move: ChessMove } {
  const next = cloneState(state);
  const nextCastling: CastlingRights = { ...castling };
  let nextEnPassant: ChessCoordinate | null = null;
  const realized: ChessMove = { ...move };

  const fromPiece = next[move.from];
  if (!fromPiece.kind) throw new Error(`No piece on ${move.from}`);
  const piece = fromPiece.kind;
  const isPawn = piece === "P";

  // Capture info (including en passant)
  if (move.enPassant) {
    const toFile = move.to[0] as ChessColumnId;
    const capRank = movingWhite ? ("5" as ChessRowId) : ("4" as ChessRowId);
    const capSq = coord(toFile, capRank);
    realized.capturedPiece = { ...next[capSq] };
    realized.capturedSquare = capSq;
    next[capSq] = emptySquare(capSq[0] as ChessColumnId);
  } else if (next[move.to].kind) {
    realized.capturedPiece = { ...next[move.to] };
    realized.capturedSquare = move.to;
  }

  // Move rook for castling
  if (move.castle === "K") {
    if (movingWhite) {
      next.F1 = { ...next.H1, kind: "R" };
      next.H1 = emptySquare("H");
    } else {
      next.F8 = { ...next.H8, kind: "R" };
      next.H8 = emptySquare("H");
    }
  } else if (move.castle === "Q") {
    if (movingWhite) {
      next.D1 = { ...next.A1, kind: "R" };
      next.A1 = emptySquare("A");
    } else {
      next.D8 = { ...next.A8, kind: "R" };
      next.A8 = emptySquare("A");
    }
  }

  // Move piece
  next[move.to] = {
    kind: move.promotion ? move.promotion : piece,
    original_column: fromPiece.original_column,
    white: movingWhite,
  };
  next[move.from] = emptySquare(move.from[0] as ChessColumnId);

  // Update castling rights on king/rook moves or captures on rook squares
  if (piece === "K") {
    if (movingWhite) { nextCastling.K = false; nextCastling.Q = false; }
    else { nextCastling.k = false; nextCastling.q = false; }
  }
  if (piece === "R") {
    if (move.from === "A1") nextCastling.Q = false;
    if (move.from === "H1") nextCastling.K = false;
    if (move.from === "A8") nextCastling.q = false;
    if (move.from === "H8") nextCastling.k = false;
  }
  // Captures on rook home squares
  if (move.to === "A1") nextCastling.Q = false;
  if (move.to === "H1") nextCastling.K = false;
  if (move.to === "A8") nextCastling.q = false;
  if (move.to === "H8") nextCastling.k = false;

  // En passant target
  if (isPawn) {
    const fromRank = move.from[1];
    const toRank = move.to[1];
    if (movingWhite && fromRank === "2" && toRank === "4") {
      nextEnPassant = coord(move.from[0] as ChessColumnId, "3");
    } else if (!movingWhite && fromRank === "7" && toRank === "5") {
      nextEnPassant = coord(move.from[0] as ChessColumnId, "6");
    }
  }

  return { state: next, castling: nextCastling, enPassant: nextEnPassant, move: realized };
}

function pathClear(state: ChessBoardState, from: ChessCoordinate, to: ChessCoordinate): boolean {
  const ff = colIndex(from[0] as ChessColumnId);
  const fr = rowIndex(from[1] as ChessRowId);
  const tf = colIndex(to[0] as ChessColumnId);
  const tr = rowIndex(to[1] as ChessRowId);
  const df = Math.sign(tf - ff);
  const dr = Math.sign(tr - fr);
  let f = ff + df;
  let r = fr + dr;
  while (f !== tf || r !== tr) {
    const sq = squareAt(f, r);
    if (!sq) return false;
    if (state[sq].kind) return false;
    f += df;
    r += dr;
  }
  return true;
}

function canPieceAttackSquare(state: ChessBoardState, from: ChessCoordinate, to: ChessCoordinate, piece: Exclude<ChessPieceKind, null>): boolean {
  const ff = colIndex(from[0] as ChessColumnId);
  const fr = rowIndex(from[1] as ChessRowId);
  const tf = colIndex(to[0] as ChessColumnId);
  const tr = rowIndex(to[1] as ChessRowId);
  const df = tf - ff;
  const dr = tr - fr;
  const adf = Math.abs(df);
  const adr = Math.abs(dr);

  switch (piece) {
    case "N":
      return (adf === 1 && adr === 2) || (adf === 2 && adr === 1);
    case "B":
      return adf === adr && adf !== 0 && pathClear(state, from, to);
    case "R":
      return (df === 0 || dr === 0) && (adf + adr !== 0) && pathClear(state, from, to);
    case "Q":
      return ((adf === adr && adf !== 0) || ((df === 0 || dr === 0) && (adf + adr !== 0))) && pathClear(state, from, to);
    case "K":
      return Math.max(adf, adr) === 1;
    case "P":
      return false; // handled separately
  }
}

function resolveSan(
  state: ChessBoardState,
  sanToken: string,
  whiteToMove: boolean,
  castling: CastlingRights,
  enPassant: ChessCoordinate | null,
  ply: number
): { move: ChessMove; nextState: ChessBoardState; nextCastling: CastlingRights; nextEnPassant: ChessCoordinate | null } {
  const parsed = parseSan(sanToken);

  if (parsed.castle) {
    const side = parsed.castle;
    const rank: ChessRowId = whiteToMove ? "1" : "8";
    const from = coord("E", rank);
    const to = coord(side === "K" ? "G" : "C", rank);
    const king = state[from];
    if (king.kind !== "K" || king.white !== whiteToMove) {
      throw new Error(`Invalid castling ${sanToken} at ply ${ply}: king not on ${from}`);
    }
    const right = whiteToMove ? (side === "K" ? castling.K : castling.Q) : (side === "K" ? castling.k : castling.q);
    if (!right) throw new Error(`Invalid castling ${sanToken} at ply ${ply}: castling right not available`);
    const rookFrom = coord(side === "K" ? "H" : "A", rank);
    const rook = state[rookFrom];
    if (rook.kind !== "R" || rook.white !== whiteToMove) {
      throw new Error(`Invalid castling ${sanToken} at ply ${ply}: rook not on ${rookFrom}`);
    }
    // squares between must be empty
    const between: ChessColumnId[] = side === "K" ? ["F", "G"] : ["D", "C", "B"];
    for (const c of between) {
      if (state[coord(c, rank)].kind) throw new Error(`Invalid castling ${sanToken} at ply ${ply}: path not clear`);
    }
    // king not in check and not passing through/ending in check
    if (inCheck(state, whiteToMove)) throw new Error(`Invalid castling ${sanToken} at ply ${ply}: king is in check`);
    const passSquares: ChessCoordinate[] = side === "K"
      ? [coord("F", rank), coord("G", rank)]
      : [coord("D", rank), coord("C", rank)];
    for (const sq of passSquares) {
      if (isSquareAttacked(state, sq, !whiteToMove)) {
        throw new Error(`Invalid castling ${sanToken} at ply ${ply}: king passes through or ends in check`);
      }
    }
    const move: ChessMove = { from, to, piece: "K", castle: side, san: sanToken };
    const applied = applyMoveToState(state, move, whiteToMove, castling);
    if (inCheck(applied.state, whiteToMove)) {
      throw new Error(`Invalid castling ${sanToken} at ply ${ply}: leaves king in check`);
    }
    return { move: applied.move, nextState: applied.state, nextCastling: applied.castling, nextEnPassant: applied.enPassant };
  }

  const to = parsed.to;
  const candidates: ChessMove[] = [];

  if (parsed.piece === "P") {
    const toFile = colIndex(to[0] as ChessColumnId);
    const toRank = rowIndex(to[1] as ChessRowId);
    const dir = whiteToMove ? 1 : -1;
    const startRank = whiteToMove ? 1 : 6; // index for rank 2 or 7
    const promotionRank = whiteToMove ? 7 : 0;

    const pawnCapture = parsed.capture || (parsed.fromFile !== undefined && parsed.fromFile !== to[0]);
    if (pawnCapture) {
      // pawn capture
      const fromRankIdx = toRank - dir;
      for (const df of [-1, 1]) {
        const fromFileIdx = toFile - df;
        if (fromFileIdx < 0 || fromFileIdx > 7) continue;
        if (fromRankIdx < 0 || fromRankIdx > 7) continue;
        const from = squareAt(fromFileIdx, fromRankIdx)!;
        if (parsed.fromFile && from[0] !== parsed.fromFile) continue;
        if (parsed.fromRank && from[1] !== parsed.fromRank) continue;
        const p = state[from];
        if (p.kind !== "P" || p.white !== whiteToMove) continue;
        const target = state[to];
        const isEp = !target.kind && enPassant === to;
        if (!target.kind && !isEp) continue;
        if (target.kind && target.white === whiteToMove) continue;
        if (!parsed.capture && !isEp) {
          // Plain "de4" style pawn capture is uncommon but accepted by some notations;
          // keep legal only when disambiguation file is given and target occupied.
        }
        if (toRank === promotionRank && !parsed.promotion) continue;
        if (toRank !== promotionRank && parsed.promotion) continue;
        candidates.push({
          from,
          to,
          piece: "P",
          capture: true,
          promotion: parsed.promotion,
          san: sanToken,
          enPassant: isEp || undefined,
        });
      }
    } else {
      // quiet pawn move (only when not a capture disambiguation)
      if (parsed.capture) {
        // capture flag with no legal capture candidates handled below
      } else if (parsed.fromFile && parsed.fromFile !== to[0]) {
        // ambiguous/malformed quiet pawn move like "de4" without capture; reject
      }
      const oneFromRank = toRank - dir;
      if (oneFromRank >= 0 && oneFromRank <= 7) {
        const oneFrom = squareAt(toFile, oneFromRank)!;
        const p = state[oneFrom];
        if (p.kind === "P" && p.white === whiteToMove && !state[to].kind) {
          if (parsed.fromFile && oneFrom[0] !== parsed.fromFile) {
            // no match
          } else if (parsed.fromRank && oneFrom[1] !== parsed.fromRank) {
            // no match
          } else {
            if (toRank === promotionRank && !parsed.promotion) {
              // invalid - promotion required
            } else if (toRank !== promotionRank && parsed.promotion) {
              // invalid
            } else {
              candidates.push({ from: oneFrom, to, piece: "P", capture: false, promotion: parsed.promotion, san: sanToken });
            }
          }
        }
      }
      // double push
      if (!parsed.capture && !state[to].kind) {
        const fromRankIdx = toRank - 2 * dir;
        if (fromRankIdx === startRank) {
          const intermediate = squareAt(toFile, toRank - dir);
          const from = squareAt(toFile, fromRankIdx);
          if (intermediate && from && !state[intermediate].kind) {
            const p = state[from];
            if (p.kind === "P" && p.white === whiteToMove) {
              if ((!parsed.fromFile || from[0] === parsed.fromFile) && (!parsed.fromRank || from[1] === parsed.fromRank)) {
                if (!parsed.promotion) {
                  candidates.push({ from, to, piece: "P", capture: false, san: sanToken });
                }
              }
            }
          }
        }
      }
    }
  } else {
    // piece move
    for (const c of COLUMNS) {
      for (const r of ROWS) {
        const from = coord(c, r);
        if (parsed.fromFile && c !== parsed.fromFile) continue;
        if (parsed.fromRank && r !== parsed.fromRank) continue;
        const p = state[from];
        if (p.kind !== parsed.piece || p.white !== whiteToMove) continue;
        if (from === to) continue;
        const target = state[to];
        if (target.kind && target.white === whiteToMove) continue;
        if (parsed.capture && !target.kind) continue; // SAN says capture but target empty (except EP, but EP only pawns)
        if (!parsed.capture && target.kind) continue;
        if (!canPieceAttackSquare(state, from, to, parsed.piece)) continue;
        candidates.push({
          from,
          to,
          piece: parsed.piece,
          capture: !!target.kind,
          san: sanToken,
        });
      }
    }
  }

  // Filter by legality (own king not in check after move)
  const legal: Array<{ move: ChessMove; nextState: ChessBoardState; nextCastling: CastlingRights; nextEnPassant: ChessCoordinate | null }> = [];
  for (const move of candidates) {
    try {
      const applied = applyMoveToState(state, move, whiteToMove, castling);
      if (!inCheck(applied.state, whiteToMove)) {
        legal.push({ move: applied.move, nextState: applied.state, nextCastling: applied.castling, nextEnPassant: applied.enPassant });
      }
    } catch {
      // ignore invalid application
    }
  }

  if (legal.length === 0) {
    throw new Error(`Illegal or unresolvable SAN "${sanToken}" at ply ${ply} (${whiteToMove ? "white" : "black"} to move)`);
  }
  if (legal.length > 1) {
    const origins = legal.map(l => l.move.from).join(", ");
    throw new Error(`Ambiguous SAN "${sanToken}" at ply ${ply} (${whiteToMove ? "white" : "black"} to move): candidates ${origins}`);
  }

  return legal[0];
}

class ChessMoves {
  moves: ChessMove[];

  constructor(pgn: string) {
    this.moves = [];
    const clean = stripPgn(pgn ?? "");
    const tokens = tokenizeMoves(clean);

    let state = initialState();
    let whiteToMove = true;
    let castling: CastlingRights = { K: true, Q: true, k: true, q: true };
    let enPassant: ChessCoordinate | null = null;

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      const ply = i + 1;
      const resolved = resolveSan(state, token, whiteToMove, castling, enPassant, ply);
      this.moves.push(resolved.move);
      state = resolved.nextState;
      castling = resolved.nextCastling;
      enPassant = resolved.nextEnPassant;
      whiteToMove = !whiteToMove;
    }
  }
}

class ChessBoard {
  state: ChessBoardState;

  constructor() {
    this.state = initialState();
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

  doMove(move: ChessMove): void {
    const fromPiece = this.state[move.from];
    if (!fromPiece.kind) {
      throw new Error(`Cannot do move: no piece on ${move.from}`);
    }

    const movingWhite = fromPiece.white;
    const piece = fromPiece.kind;

    // Save capture info for undo if not already provided (e.g. manual moves).
    if (!move.capturedSquare) {
      if (move.enPassant) {
        const capRank = movingWhite ? ("5" as ChessRowId) : ("4" as ChessRowId);
        const capSq = coord(move.to[0] as ChessColumnId, capRank);
        move.capturedSquare = capSq;
        move.capturedPiece = { ...this.state[capSq] };
      } else if (this.state[move.to].kind) {
        move.capturedSquare = move.to;
        move.capturedPiece = { ...this.state[move.to] };
      }
    }

    // Handle en passant capture removal.
    if (move.enPassant) {
      const capRank = movingWhite ? ("5" as ChessRowId) : ("4" as ChessRowId);
      const capSq = coord(move.to[0] as ChessColumnId, capRank);
      this.state[capSq] = emptySquare(capSq[0] as ChessColumnId);
    }

    // Handle castling rook movement.
    if (move.castle === "K") {
      if (movingWhite) {
        this.state.F1 = { ...this.state.H1, kind: "R" };
        this.state.H1 = emptySquare("H");
      } else {
        this.state.F8 = { ...this.state.H8, kind: "R" };
        this.state.H8 = emptySquare("H");
      }
    } else if (move.castle === "Q") {
      if (movingWhite) {
        this.state.D1 = { ...this.state.A1, kind: "R" };
        this.state.A1 = emptySquare("A");
      } else {
        this.state.D8 = { ...this.state.A8, kind: "R" };
        this.state.A8 = emptySquare("A");
      }
    }

    this.state[move.to] = {
      kind: move.promotion ? move.promotion : piece,
      original_column: fromPiece.original_column,
      white: movingWhite,
    };
    this.state[move.from] = emptySquare(move.from[0] as ChessColumnId);
  }

  undoMove(move: ChessMove): void {
    const movedPiece = this.state[move.to];
    if (!movedPiece.kind) {
      throw new Error(`Cannot undo move: no piece on ${move.to}`);
    }

    const movingWhite = movedPiece.white;

    // Move the piece back (undo promotion to pawn).
    this.state[move.from] = {
      kind: move.promotion ? "P" : movedPiece.kind,
      original_column: movedPiece.original_column,
      white: movingWhite,
    };

    // Restore destination / captured piece.
    if (move.capturedSquare && move.capturedPiece) {
      // For normal captures, capturedSquare is move.to.
      if (move.capturedSquare === move.to) {
        this.state[move.to] = { ...move.capturedPiece };
      } else {
        // En passant: destination square becomes empty, captured pawn restored on its square.
        this.state[move.to] = emptySquare(move.to[0] as ChessColumnId);
        this.state[move.capturedSquare] = { ...move.capturedPiece };
      }
    } else {
      this.state[move.to] = emptySquare(move.to[0] as ChessColumnId);
    }

    // Undo castling rook movement.
    if (move.castle === "K") {
      if (movingWhite) {
        this.state.H1 = { ...this.state.F1, kind: "R" };
        this.state.F1 = emptySquare("F");
      } else {
        this.state.H8 = { ...this.state.F8, kind: "R" };
        this.state.F8 = emptySquare("F");
      }
    } else if (move.castle === "Q") {
      if (movingWhite) {
        this.state.A1 = { ...this.state.D1, kind: "R" };
        this.state.D1 = emptySquare("D");
      } else {
        this.state.A8 = { ...this.state.D8, kind: "R" };
        this.state.D8 = emptySquare("D");
      }
    }
  }
}

export { ChessBoard, ChessMoves };
export type { ChessMove, ChessPiece, ChessPieceKind, ChessCoordinate, ChessBoardState, ChessRowId, ChessColumnId };
