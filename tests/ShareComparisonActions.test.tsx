import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ShareComparisonActions } from "../src/components/compare/ShareComparisonActions";

describe("ShareComparisonActions", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it("copies the current comparison URL to the clipboard", async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });

        render(
            <MemoryRouter initialEntries={["/compare?p1=magnus&p2=hikaru"]}>
                <ShareComparisonActions />
            </MemoryRouter>,
        );

        fireEvent.click(screen.getByRole("button", { name: "Copy link" }));

        await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
        expect(writeText.mock.calls[0][0]).toContain("/compare?p1=magnus&p2=hikaru");
        expect(await screen.findByText("Link copied to clipboard.")).toBeTruthy();
    });

    it("shows a manual copy dialog when clipboard access fails", async () => {
        const writeText = vi.fn().mockRejectedValue(new Error("blocked"));
        Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });

        render(
            <MemoryRouter initialEntries={["/compare?p1=magnus&p2=hikaru"]}>
                <ShareComparisonActions />
            </MemoryRouter>,
        );

        fireEvent.click(screen.getByRole("button", { name: "Copy link" }));

        expect(await screen.findByRole("dialog", { name: "Copy this link" })).toBeTruthy();
        const input = screen.getByLabelText("Comparison link") as HTMLInputElement;
        expect(input.value).toContain("/compare?p1=magnus&p2=hikaru");
        expect(input.readOnly).toBe(true);

        fireEvent.click(screen.getByRole("button", { name: "Close" }));
        await waitFor(() => expect(screen.queryByRole("dialog", { name: "Copy this link" })).toBeNull());
    });

    it("prints the page", () => {
        const print = vi.fn();
        vi.stubGlobal("print", print);

        render(
            <MemoryRouter initialEntries={["/compare?p1=magnus&p2=hikaru"]}>
                <ShareComparisonActions />
            </MemoryRouter>,
        );

        fireEvent.click(screen.getByRole("button", { name: "Print" }));
        expect(print).toHaveBeenCalledTimes(1);
    });
});
