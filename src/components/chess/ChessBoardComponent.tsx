import './ChessBoardComponent.css'
import type { GameState } from '../../pages/GameViewer';

function ChessBoardComponent({ state }: { state: GameState }) {
  let rot = state.flipped ? "180deg" : "0deg";
  let irot = state.flipped ? "-180deg" : "0deg";

  return (
    <>
      <div className="chessboard" style={{ rotate: rot }}>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("A8")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("B8")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("C8")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("D8")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("E8")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("F8")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("G8")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("H8")}</p>

        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("A7")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("B7")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("C7")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("D7")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("E7")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("F7")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("G7")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("H7")}</p>

        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("A6")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("B6")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("C6")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("D6")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("E6")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("F6")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("G6")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("H6")}</p>

        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("A5")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("B5")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("C5")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("D5")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("E5")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("F5")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("G5")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("H5")}</p>

        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("A4")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("B4")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("C4")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("D4")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("E4")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("F4")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("G4")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("H4")}</p>

        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("A3")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("B3")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("C3")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("D3")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("E3")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("F3")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("G3")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("H3")}</p>

        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("A2")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("B2")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("C2")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("D2")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("E2")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("F2")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("G2")}</p>
        <p className="chessboardItemOdd" style={{ rotate: irot }}>{state.board.getIcon("H2")}</p>

        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("A1")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("B1")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("C1")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("D1")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("E1")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("F1")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("G1")}</p>
        <p className="chessboardItemEven" style={{ rotate: irot }}>{state.board.getIcon("H1")}</p>
      </div>
    </>
  )
}

export default ChessBoardComponent
