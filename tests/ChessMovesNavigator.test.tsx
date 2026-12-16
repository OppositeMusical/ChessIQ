import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import ChessMovesNavigator from "../src/components/chess/ChessMovesNavigator";
import { ChessBoard, ChessMoves } from "../src/types/ChessBoardTypes";
import type { GameState } from "../src/pages/GameViewer";

function Harness() {
    const [state, setState] = useState<GameState>({
        currentMove: 0,
        board: new ChessBoard(),
        moves: new ChessMoves("1. e4 e5 2. Nf3 Nc6"),
        flipped: false,
    });

    return (
        <div>
            <div data-testid="move">{state.currentMove}</div>
            <div data-testid="flipped">{String(state.flipped)}</div>
            <div data-testid="e4">{String(state.board.state.E4.kind)}</div>
            <ChessMovesNavigator state={state} setGameState={setState} />
        </div>
    );
}

describe("ChessMovesNavigator", () => {
    it("moves forward, backward, and ignores out-of-range navigation", () => {
        render(<Harness />);

        expect(screen.getByTestId("move").textContent).toBe("0");
        expect(screen.getByTestId("e4").textContent).toBe("null");

        fireEvent.click(screen.getByRole("button", { name: "Previous" }));
        expect(screen.getByTestId("move").textContent).toBe("0");

        fireEvent.click(screen.getByRole("button", { name: "Next" }));
        expect(screen.getByTestId("move").textContent).toBe("1");
        expect(screen.getByTestId("e4").textContent).toBe("P");

        fireEvent.click(screen.getByRole("button", { name: "Next" }));
        fireEvent.click(screen.getByRole("button", { name: "Next" }));
        fireEvent.click(screen.getByRole("button", { name: "Next" }));
        expect(screen.getByTestId("move").textContent).toBe("4");

        fireEvent.click(screen.getByRole("button", { name: "Next" }));
        expect(screen.getByTestId("move").textContent).toBe("4");

        fireEvent.click(screen.getByRole("button", { name: "Previous" }));
        expect(screen.getByTestId("move").textContent).toBe("3");
    });

    it("flips the board and jumps with the slider", () => {
        render(<Harness />);

        fireEvent.click(screen.getByRole("button", { name: "Flip" }));
        expect(screen.getByTestId("flipped").textContent).toBe("true");

        const slider = screen.getByRole("slider");
        fireEvent.change(slider, { target: { value: "2" } });
        expect(screen.getByTestId("move").textContent).toBe("2");
        expect(screen.getByTestId("e4").textContent).toBe("P");
    });
});
