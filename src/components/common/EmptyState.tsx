/**
 * EmptyState: shown when a request worked but there's nothing to show (Epic 10, US-58).
 *
 *   <EmptyState title="No games yet" message="Magnus hasn't played any games." />
 *
 * "Nothing here" is different from "it failed", so this is calm grey text, not a
 * red alert. It says WHY it's empty and, where useful, offers a next step
 * (`action`, e.g. a "Clear filters" button), so the user isn't left stuck.
 */
import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";

interface EmptyStateProps {
    title: string;
    message?: string;
    /** An optional next step, such as a button or link. */
    action?: ReactNode;
}

export function EmptyState({ title, message, action }: EmptyStateProps) {
    return (
        <Box sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
            <InboxOutlinedIcon fontSize="large" aria-hidden="true" />
            <Typography variant="h6" component="p" color="text.primary" sx={{ mt: 1 }}>
                {title}
            </Typography>
            {message && <Typography sx={{ mt: 0.5 }}>{message}</Typography>}
            {action && <Box sx={{ mt: 2 }}>{action}</Box>}
        </Box>
    );
}
