import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import type { HistoryPoint } from "../src/types/comparison";

const { lineChartMock } = vi.hoisted(() => ({
    lineChartMock: vi.fn(() => <div data-testid="line-chart" />) as any,
}));

vi.mock("@mui/x-charts/LineChart", () => ({
    LineChart: lineChartMock,
}));

import { RatingHistoryChart } from "../src/components/charts/RatingHistoryChart";

describe("RatingHistoryChart", () => {
    it("passes comparison points and player names to the line chart", () => {
        const points: HistoryPoint[] = [
            { date: new Date(Date.UTC(2024, 0, 1)), a: 2000, b: 1900 },
            { date: new Date(Date.UTC(2024, 1, 1)), a: 2010, b: null },
        ];

        render(<RatingHistoryChart points={points} nameA="Magnus" nameB="Hikaru" />);

        expect(lineChartMock).toHaveBeenCalledTimes(1);
        const props = (lineChartMock as any).mock.calls[0][0] as {
            dataset: HistoryPoint[];
            series: Array<{ dataKey: string; label: string; connectNulls: boolean }>;
        };
        expect(props.dataset).toBe(points);
        expect(props.series.map((s) => [s.dataKey, s.label, s.connectNulls])).toEqual([
            ["a", "Magnus", true],
            ["b", "Hikaru", true],
        ]);
    });
});
