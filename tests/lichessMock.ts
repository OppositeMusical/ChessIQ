/**
 * Test helper: fakes the Lichess API so tests never call the real site.
 *
 *   mockLichess({ "/api/user/magnus": magnusProfile });
 *
 * Each key is a request path (query strings are ignored; like Lichess, letter case
 * doesn't matter), and the value
 * is what that request returns. A string value is sent as-is (for NDJSON); anything
 * else is sent as JSON. Unknown paths answer 404.
 */
import { vi } from "vitest";
import type { LichessUserResponse } from "../src/types/player";

export function mockLichess(routes: Record<string, unknown>) {
    const fetchMock = vi.fn<typeof fetch>(async (input) => {
        const path = new URL(String(input)).pathname.toLowerCase();
        const route = Object.keys(routes).find((key) => key.toLowerCase() === path);
        if (route === undefined) {
            return new Response("", { status: 404 });
        }
        const body = routes[route];
        return new Response(typeof body === "string" ? body : JSON.stringify(body), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
}

/** A minimal Lichess profile, with optional overrides. */
export function makeUser(username: string, overrides: Partial<LichessUserResponse> = {}): LichessUserResponse {
    return { id: username.toLowerCase(), username, ...overrides };
}
