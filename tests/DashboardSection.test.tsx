import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ListItem, ListItemText } from "@mui/material";
import { DashboardSection } from "../src/components/dashboard/DashboardSection";

describe("DashboardSection", () => {
    it("renders a labelled section and an empty message", () => {
        render(
            <DashboardSection
                id="favorites"
                title="Favorite players"
                emptyMessage="No favorites yet."
                isEmpty
            />,
        );

        const region = screen.getByRole("region", { name: "Favorite players" });
        expect(region).toBeTruthy();
        expect(screen.getByRole("heading", { level: 2, name: "Favorite players" }).getAttribute("id")).toBe("favorites-heading");
        expect(screen.getByText("No favorites yet.")).toBeTruthy();
    });

    it("renders a header and list items when not empty", () => {
        render(
            <DashboardSection
                id="goals"
                title="Rating goals"
                emptyMessage="No goals yet."
                isEmpty={false}
                header={<div>Goal form</div>}
            >
                <ListItem>
                    <ListItemText primary="Magnus" />
                </ListItem>
            </DashboardSection>,
        );

        expect(screen.getByText("Goal form")).toBeTruthy();
        expect(screen.getByText("Magnus")).toBeTruthy();
        expect(screen.queryByText("No goals yet.")).toBeNull();
    });
});
