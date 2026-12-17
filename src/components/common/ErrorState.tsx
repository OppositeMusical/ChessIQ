/**
 * ErrorState: an error message with an optional "Try again" button
 * (Epic 10: US-56 meaningful errors, US-57 retry subject to rate limits).
 *
 *   {games.status === "error" && <ErrorState message={games.error} onRetry={games.reload} />}
 *
 * The message comes from the service that failed. apiClient words those messages
 * for users (rate limit, no connection, Lichess down), so this just shows them.
 *
 * Rate limits: after an HTTP 429, apiClient refuses every request for a minute.
 * Retrying sooner would only fail again, so the button stays disabled and counts
 * down ("Try again in 42s") until requests are allowed, then turns back on.
 */
import { useEffect, useState } from "react";
import { Alert, Button } from "@mui/material";
import { rateLimitSecondsLeft } from "../../services/apiClient";

interface ErrorStateProps {
    message: string;
    /** Called by "Try again". Leave it out when retrying can't help (e.g. a bad username). */
    onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
    const [secondsLeft, setSecondsLeft] = useState(rateLimitSecondsLeft);
    const waiting = secondsLeft > 0;

    // While rate-limited, re-read the time left once a second. When it reaches 0,
    // `waiting` turns false and the cleanup stops the timer. It's also cleared if
    // the message goes away first.
    useEffect(() => {
        if (!waiting) return;
        const timer = setInterval(() => setSecondsLeft(rateLimitSecondsLeft()), 1000);
        return () => clearInterval(timer);
    }, [waiting]);

    return (
        <Alert
            severity="error"
            action={
                onRetry && (
                    <Button color="inherit" size="small" onClick={onRetry} disabled={waiting}>
                        {waiting ? `Try again in ${secondsLeft}s` : "Try again"}
                    </Button>
                )
            }
        >
            {message}
        </Alert>
    );
}
