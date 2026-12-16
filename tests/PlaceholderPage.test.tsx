import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { PlaceholderPage } from "../src/components/common/PlaceholderPage";

describe("PlaceholderPage", () => {
    it("renders the page title and coming soon message", () => {
        render(<PlaceholderPage title="Leaderboards" />);

        expect(screen.getByRole("heading", { level: 1, name: "Leaderboards" })).toBeTruthy();
        expect(screen.getByText("Coming soon.")).toBeTruthy();
    });
});
