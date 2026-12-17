/**
 * LoadingState: a spinner and a short message, shown while a request runs (Epic 10, US-55).
 *
 *   {games.status === "loading" && <LoadingState message="Loading games..." />}
 *
 * Every page uses this one component, so loading looks and reads the same everywhere.
 * role="status" makes screen readers announce the message without moving focus,
 * so blind users also know something is happening.
 */
import { CircularProgress, Stack, Typography } from "@mui/material";

interface LoadingStateProps {
    /** What is loading, e.g. "Loading recent games...". */
    message: string;
}

export function LoadingState({ message }: LoadingStateProps) {
    return (
        <Stack role="status" direction="row" spacing={2} sx={{ alignItems: "center", py: 2 }}>
            {/* aria-hidden: the spinner is decoration; the text says what's happening. */}
            <CircularProgress size={24} aria-hidden="true" />
            <Typography>{message}</Typography>
        </Stack>
    );
}
