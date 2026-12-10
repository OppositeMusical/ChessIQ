import './ChessMovesNavigator.css'
import type { GameState } from "../../pages/GameViewer"

function ChessMovesNavigator({ state, setGameState }: { state: GameState, setGameState: (newState: GameState) => void }) {
  function navigateToMove(index: number) {
    while (index > state.currentMove) {
      state.board.doMove(state.moves.moves[state.currentMove]);
      state.currentMove += 1;
    }

    while (index < state.currentMove) {
      state.currentMove -= 1;
      state.board.undoMove(state.moves.moves[state.currentMove]);
    }

    setGameState({ ...state });
  }

  function goNext() {
    if (state.currentMove < state.moves.moves.length) {
      state.board.doMove(state.moves.moves[state.currentMove]);
      state.currentMove += 1;

      setGameState({ ...state });
    }
  }

  function goPrevious() {
    if (state.currentMove > 0) {
      state.currentMove -= 1;
      state.board.undoMove(state.moves.moves[state.currentMove]);

      setGameState({ ...state });
    }
  }

  const movesList = state.moves.moves.map((move, index) => {
    const className = index == state.currentMove ? "btn-secondary" : "btn-dark";
    return <button className={`btn ${className}`} onClick={() => navigateToMove(index)}>{move.san}</button>
  });

  return (
    <div className="container">
      <div className="row">
        <button className="chess-nav-btn btn btn-secondary col-sm" onClick={goPrevious}>Previous move</button>
        <button className="chess-nav-btn btn btn-secondary col-sm" onClick={goNext}>Next move</button>
      </div>
      <div className="row">
        <div className="chess-navigator-moves-list ">
          <div className="btn-group">
            {movesList}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChessMovesNavigator
