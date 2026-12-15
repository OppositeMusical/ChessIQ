import './ChessMovesNavigator.css'
import type { GameState } from "../../pages/GameViewer"
import { Button, ButtonGroup, Divider, Grid, Slider } from '@mui/material';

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

  function flip() {
    state.flipped = !state.flipped;

    setGameState({ ...state });
  }

  const movesList = state.moves.moves.map((move, index) => {
    return {
      value: index,
      label: move.san
    }
  });

  return (
    <Grid className="chess-navigator-moves-list" sx={{ textAlign: "center" }}>
      <ButtonGroup variant="contained" aria-label="Previous/Next">
        <Button onClick={goPrevious}>Previous</Button>
        <Button onClick={goNext}>Next</Button>
        <Button onClick={flip} variant="contained">Flip</Button>
      </ButtonGroup>
      <Slider
        aria-label="Moves list"
        step={1}
        min={0}
        max={movesList.length}
        valueLabelDisplay="off"
        onChange={(_, value) => navigateToMove(value as number)}
        value={state.currentMove}
      />
    </Grid>
  )
}

export default ChessMovesNavigator
