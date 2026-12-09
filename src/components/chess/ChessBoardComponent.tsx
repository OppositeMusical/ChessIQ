import { useState } from 'react'
import './ChessBoardComponent.css'
import { ChessBoard } from '../../types/ChessBoardTypes';

function ChessBoardComponent() {
  let [boardState, setBoardState] = useState<ChessBoard>(new ChessBoard);

  return (
    <>
      <div className="chessboard">
        <p className="chessboardItemOdd">{boardState.getIcon("A8")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("B8")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("C8")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("D8")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("E8")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("F8")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("G8")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("H8")}</p>

        <p className="chessboardItemEven">{boardState.getIcon("A7")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("B7")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("C7")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("D7")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("E7")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("F7")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("G7")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("H7")}</p>

        <p className="chessboardItemOdd">{boardState.getIcon("A6")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("B6")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("C6")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("D6")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("E6")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("F6")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("G6")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("H6")}</p>

        <p className="chessboardItemEven">{boardState.getIcon("A5")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("B5")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("C5")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("D5")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("E5")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("F5")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("G5")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("H5")}</p>

        <p className="chessboardItemOdd">{boardState.getIcon("A4")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("B4")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("C4")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("D4")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("E4")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("F4")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("G4")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("H4")}</p>

        <p className="chessboardItemEven">{boardState.getIcon("A3")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("B3")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("C3")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("D3")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("E3")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("F3")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("G3")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("H3")}</p>

        <p className="chessboardItemOdd">{boardState.getIcon("A2")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("B2")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("C2")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("D2")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("E2")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("F2")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("G2")}</p>
        <p className="chessboardItemOdd">{boardState.getIcon("H2")}</p>

        <p className="chessboardItemEven">{boardState.getIcon("A1")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("B1")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("C1")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("D1")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("E1")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("F1")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("G1")}</p>
        <p className="chessboardItemEven">{boardState.getIcon("H1")}</p>
      </div>
    </>
  )
}

export default ChessBoardComponent
