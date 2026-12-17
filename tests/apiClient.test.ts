import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
    LICHESS_BASE_URL,
    NetworkError,
    NotFoundError,
    RateLimitError,
    lichessFetch,
    lichessJson,
    rateLimitSecondsLeft,
} from "../src/services/apiClient";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
});

function jsonResponse(body: unknown, status = 200) {
    return new Response(JSON.stringify(body), { status });
}

describe("lichessFetch", () => {
    it("calls the Lichess URL with the Accept header", async () => {
        fetchMock.mockResolvedValue(jsonResponse({}));
        await lichessFetch("/api/user/magnus");

        expect(fetchMock).toHaveBeenCalledWith(`${LICHESS_BASE_URL}/api/user/magnus`, {
            headers: { Accept: "application/json" },
        });
    });

    it("runs requests one at a time, in order", async () => {
        // Hold the first response until we choose to release it.
        let releaseFirst!: (response: Response) => void;
        fetchMock.mockReturnValueOnce(new Promise((resolve) => { releaseFirst = resolve; }));
        fetchMock.mockResolvedValueOnce(jsonResponse({}));

        const first = lichessFetch("/first");
        const second = lichessFetch("/second");
        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

        // The second request must not start while the first is still running.
        await Promise.resolve();
        expect(fetchMock).toHaveBeenCalledTimes(1);

        releaseFirst(jsonResponse({}));
        await first;
        await second;
        expect(fetchMock).toHaveBeenCalledTimes(2);
        expect(fetchMock.mock.calls[1][0]).toBe(`${LICHESS_BASE_URL}/second`);
    });

    it("keeps going after a request fails", async () => {
        fetchMock.mockRejectedValueOnce(new Error("network down"));
        fetchMock.mockResolvedValueOnce(jsonResponse({}));

        // Epic 10 (US-56): a request that never reached Lichess is explained in
        // plain words, instead of passing on the browser's own error text.
        await expect(lichessFetch("/first")).rejects.toBeInstanceOf(NetworkError);
        await expect(lichessFetch("/second")).resolves.toBeInstanceOf(Response);
    });

    it("explains a Lichess server error in plain words (Epic 10, US-56)", async () => {
        fetchMock.mockResolvedValueOnce(new Response("", { status: 503 }));
        await expect(lichessJson("/api/player")).rejects.toThrow(
            "Lichess is having problems right now (HTTP 503). Please try again in a few minutes.",
        );
    });

    it("reports how long the rate limit has left (Epic 10, US-57)", async () => {
        expect(rateLimitSecondsLeft()).toBe(0);
        fetchMock.mockResolvedValueOnce(new Response("", { status: 429 }));
        await expect(lichessFetch("/first")).rejects.toBeInstanceOf(RateLimitError);
        expect(rateLimitSecondsLeft()).toBe(60);
    });

    it("blocks requests for a minute after a 429", async () => {
        vi.useFakeTimers();
        fetchMock.mockResolvedValue(new Response("", { status: 429 }));

        await expect(lichessFetch("/first")).rejects.toBeInstanceOf(RateLimitError);
        // Blocked: fails without calling fetch.
        await expect(lichessFetch("/second")).rejects.toThrow(/try again in 60 seconds/);
        expect(fetchMock).toHaveBeenCalledTimes(1);

        // A minute later, requests are allowed again.
        vi.advanceTimersByTime(60_000);
        fetchMock.mockResolvedValue(jsonResponse({}));
        await expect(lichessFetch("/third")).resolves.toBeInstanceOf(Response);
    });
});

describe("lichessJson", () => {
    it("parses JSON and caches it", async () => {
        fetchMock.mockResolvedValue(jsonResponse({ id: "magnus" }));

        expect(await lichessJson("/api/user/magnus")).toEqual({ id: "magnus" });
        expect(await lichessJson("/api/user/magnus")).toEqual({ id: "magnus" });
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("throws NotFoundError for a 404", async () => {
        fetchMock.mockResolvedValue(new Response("", { status: 404 }));
        await expect(lichessJson("/api/user/nobody")).rejects.toBeInstanceOf(NotFoundError);
    });

    it("throws for other errors", async () => {
        fetchMock.mockResolvedValue(new Response("", { status: 500 }));
        await expect(lichessJson("/api/user/x")).rejects.toThrow("HTTP 500");
    });
});