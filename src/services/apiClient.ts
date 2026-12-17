/**
 * apiClient: the shared way to call the Lichess API.
 *
 * Lichess asks apps to (https://lichess.org/page/api-tips):
 *  - make only ONE request at a time, and
 *  - wait a full minute after an HTTP 429 ("Too Many Requests") response.
 *
 * Every request goes through a queue, so requests run one after another in the order
 * they were made. After a 429, new requests fail straight away with a RateLimitError
 * until the minute is up. JSON responses are also cached for the session, so going
 * back to a comparison doesn't download the same data again.
 */

export const LICHESS_BASE_URL = "https://lichess.org";
const RATE_LIMIT_WAIT_MS = 60_000;

/** Thrown while Lichess is rate-limiting us. The message is safe to show to users. */

export class RateLimitError extends Error {
    retryAfterSeconds: number;

    constructor(retryAfterSeconds: number){
        super(`Lichess is limiting requests. Please try again in ${retryAfterSeconds} seconds.`);
        this.name = "RateLimitError";
        this.retryAfterSeconds = retryAfterSeconds;
    }
}


/** Thrown when Lichess answers 404 (e.g. the username doesn't exist). */
export class NotFoundError extends Error {
    constructor() {
        super("Not found on Lichess.");
        this.name = "NotFoundError";
    }
}

/**
 * Thrown when the request never reached Lichess: the user is offline, or the
 * connection dropped. Epic 10 (US-56): without this, users saw the browser's
 * own text ("Failed to fetch"), which doesn't say what went wrong or what to do.
 */
export class NetworkError extends Error {
    constructor() {
        super("Couldn't reach Lichess. Check your internet connection and try again.");
        this.name = "NetworkError";
    }
}

/**
 * A user-facing message for an HTTP error status (US-56). Services that read
 * responses themselves (e.g. game downloads) use this too, so every page
 * explains the same failure in the same words.
 */
export function describeHttpError(status: number): string {
    if (status >= 500) {
        return `Lichess is having problems right now (HTTP ${status}). Please try again in a few minutes.`;
    }
    return `Lichess request failed (HTTP ${status}).`;
}

/**
 * Seconds until requests are allowed again after a 429, or 0 if they're allowed now.
 * Epic 10 (US-57): "Try again" buttons read this so they stay disabled, with a
 * countdown, until Lichess's minute is up. Retrying sooner would only fail again.
 */
export function rateLimitSecondsLeft(): number {
    return Math.max(0, Math.ceil((blockedUntil - Date.now()) / 1000));
}

// The end of the queue. Each new request waits for this promise, then becomes the new end.
let queue: Promise<unknown> = Promise.resolve();
// Time (in ms since 1970) until which we must not send requests. 0 = not blocked.
let blockedUntil = 0;
// Parsed JSON responses, keyed by path.
const cache = new Map<string, unknown>();

/**
 * Sends a GET request to Lichess, e.g. lichessFetch("/api/user/magnus").
 * Requests run one at a time, in the order this function was called.
 */
export function lichessFetch(path: string, accept = "application/json"):
Promise<Response> {
    const run = queue.then(async () => {
        const waitMs = blockedUntil - Date.now();
        if(waitMs > 0) {
            throw new RateLimitError(Math.ceil(waitMs / 1000));
        }

        let response: Response;
        try {
            response = await fetch(`${LICHESS_BASE_URL}${path}`, {
                headers: {Accept: accept},
            });
        } catch {
            // fetch only rejects when no response arrived at all (offline, DNS,
            // connection reset). HTTP errors such as 500 still resolve normally.
            throw new NetworkError();
        }

        if(response.status === 429) {
            blockedUntil = Date.now() + RATE_LIMIT_WAIT_MS;
            throw new RateLimitError(RATE_LIMIT_WAIT_MS / 1000);
        }
        return response;
    });

    // The next request waits for this one, even if this one fails.
    // Without .catch, one failed request would reject every request after it.
    queue = run.catch(() => undefined);
    return run
}

/** GETs a Lichess path and parses the JSON. Throws NotFoundError on 404. */

export async function lichessJson<T>(path: string): Promise<T> {
    if(cache.has(path)) {
        return cache.get(path) as T;
    }
    const response = await lichessFetch(path);
    if(response.status === 404){
        throw new NotFoundError();
    }
    if(!response.ok){
        throw new Error(describeHttpError(response.status));
    }
    const data = (await response.json()) as T;
    cache.set(path, data);
    return data;
}

/** Clears the queue, rate limit and cache. Tests call this so they can't affect each other. */
export function resetApiClient(): void {
    queue = Promise.resolve();
    blockedUntil = 0;
    cache.clear();
}
