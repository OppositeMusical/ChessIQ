/**
 * RatingHistoryChart: two players' ratings over time as two lines on one chart (US-42).
 *
 * It only draws. RatingHistorySection loads and prepares the data.
 */
import { LineChart } from "@mui/x-charts/LineChart";
import type { HistoryPoint } from "../../types/comparison";

interface RatingHistoryChartProps {
    points: HistoryPoint[];
    nameA: string;
    nameB: string;
}

const formatMonth = (date: Date) =>
    date.toLocaleDateString(undefined, { year: "numeric", month: "short", timeZone: "UTC" });

export function RatingHistoryChart({ points, nameA, nameB }: RatingHistoryChartProps) {
    return (
        <LineChart
            // `dataset` is the list of points; each series reads one field from it.
            dataset={points}
            xAxis={[{ dataKey: "date", scaleType: "time", valueFormatter: formatMonth }]}
            series={[
                // connectNulls draws a line across days where the player has no rating,
                // instead of breaking the line into dots.
                { dataKey: "a", label: nameA, connectNulls: true, showMark: false },
                { dataKey: "b", label: nameB, connectNulls: true, showMark: false },
            ]}
            height={320}
        />
    );
}
