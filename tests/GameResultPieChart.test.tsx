import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

const { pieChartMock } = vi.hoisted(() => ({
    pieChartMock: vi.fn(() => <div data-testid="pie-chart" />) as any,
}));

vi.mock("@mui/x-charts/PieChart", () => ({
    PieChart: pieChartMock,
}));

import { GameResultPieChart } from "../src/components/charts/GameResultPieChart";

describe("GameResultPieChart", () => {
    it("shows an empty message when there are no completed games", () => {
        render(<GameResultPieChart results={{ win: 0, loss: 0, draw: 0 } as any} />);
        expect(screen.getByText("No completed games available.")).toBeTruthy();
        expect(pieChartMock).not.toHaveBeenCalled();
    });

    it("renders a pie chart with win/loss/draw data", () => {
        render(<GameResultPieChart results={{ win: 5, loss: 3, draw: 2 } as any} />);

        expect(screen.getByTestId("pie-chart")).toBeTruthy();
        const props = (pieChartMock as any).mock.calls[0][0] as { series: Array<{ data: Array<{ label: string; value: number }> }> };
        expect(props.series[0].data.map((d) => [d.label, d.value])).toEqual([
            ["Wins", 5],
            ["Losses", 3],
            ["Draws", 2],
        ]);
    });
});
