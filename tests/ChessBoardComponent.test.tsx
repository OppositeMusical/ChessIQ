import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import ChessBoardComponent from "../src/components/chess/ChessBoardComponent";
import { ChessBoard, ChessMoves } from "../src/types/ChessBoardTypes";
import type { GameState } from "../src/pages/GameViewer";

function makeState(flipped = false): GameState {
    return {
        currentMove: 0,
        board: new ChessBoard(),
        moves: new ChessMoves(""),
        flipped,
    };
}

describe("ChessBoardComponent", () => {
    it("renders the starting position pieces", () => {
        const { container } = render(<ChessBoardComponent state={makeState()} />);

        expect(container.querySelectorAll(".chessboard p")).toHaveLength(64);
        expect(screen.getAllByText("p")).toHaveLength(8);
        expect(screen.getAllByText("o")).toHaveLength(8);
        expect(screen.getByText("k")).toBeTruthy();
        expect(screen.getByText("l")).toBeTruthy();
    });

    it("rotates the board when flipped", () => {
        const { container, rerender } = render(<ChessBoardComponent state={makeState(false)} />);
        const board = container.querySelector(".chessboard") as HTMLElement;
        expect(board.style.rotate).toBe("0deg");

        rerender(<ChessBoardComponent state={makeState(true)} />);
        expect((container.querySelector(".chessboard") as HTMLElement).style.rotate).toBe("180deg");
    });

    it("maps board positions to known piece icons", () => {
        const board = new ChessBoard();

        expect(board.getIcon("A2")).toBe("p");
        expect(board.getIcon("E1")).toBe("k");
        expect(board.getIcon("E8")).toBe("l");
        expect(board.getIcon("A7")).toBe("o");
        expect(board.getIcon("D1")).toBe("q");
        expect(board.getIcon("D8")).toBe("w");
        expect(board.getIcon("A1")).toBe("r");
        expect(board.getIcon("A8")).toBe("t");
        expect(board.getIcon("B1")).toBe("h");
        expect(board.getIcon("B8")).toBe("j");
        expect(board.getIcon("C1")).toBe("b");
        expect(board.getIcon("C8")).toBe("n");
        expect(board.getIcon("E4")).toBe(".");
    });
});
