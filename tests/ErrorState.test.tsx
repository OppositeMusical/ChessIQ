/**
 * Tests for the shared error message with "Try again" (Epic 10: US-56, US-57).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { ErrorState } from "../src/components/common/ErrorState";
import { lichessFetch } from "../src/services/apiClient";

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe("ErrorState", () => {
    it("shows the message, and Try again calls onRetry", () => {
        const onRetry = vi.fn();
        render(<ErrorState message="Couldn't reach Lichess." onRetry={onRetry} />);

        expect(screen.getByRole("alert").textContent).toContain("Couldn't reach Lichess.");
        fireEvent.click(screen.getByRole("button", { name: "Try again" }));
        expect(onRetry).toHaveBeenCalledTimes(1);
    });

    it("has no button when retrying can't help", () => {
        render(<ErrorState message="That username isn't valid." />);
        expect(screen.queryByRole("button")).toBeNull();
    });

    it("waits out a rate limit before allowing a retry (US-57)", async () => {
        vi.useFakeTimers();
        // A 429 from Lichess blocks every request for 60 seconds.
        vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 429 })));
        await expect(lichessFetch("/api/user/magnus")).rejects.toThrow("Lichess is limiting requests");

        const onRetry = vi.fn();
        render(<ErrorState message="Lichess is limiting requests." onRetry={onRetry} />);

        const button = screen.getByRole("button", { name: "Try again in 60s" }) as HTMLButtonElement;
        expect(button.disabled).toBe(true);

        // The countdown ticks once a second.
        act(() => vi.advanceTimersByTime(15_000));
        expect(screen.getByRole("button", { name: "Try again in 45s" })).toBeTruthy();

        // When the minute is up, the button works again.
        act(() => vi.advanceTimersByTime(45_000));
        const ready = screen.getByRole("button", { name: "Try again" }) as HTMLButtonElement;
        expect(ready.disabled).toBe(false);
        fireEvent.click(ready);
        expect(onRetry).toHaveBeenCalledTimes(1);
    });
});
