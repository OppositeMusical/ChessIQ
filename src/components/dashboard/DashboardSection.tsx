/**
 * DashboardSection: the shared frame for each dashboard list (favorites, bookmarks,
 * goals). It gives them all the same heading, empty message and card look, so each
 * section only has to render its own list items.
 *
 * Accessibility: the <section> is labelled by its heading (aria-labelledby), so
 * screen-reader users can jump between dashboard sections by name.
 */
import type { ReactNode } from "react";
import { Box, List, Paper, Typography } from "@mui/material";

interface DashboardSectionProps {
    /** Unique id prefix, used for the heading id. */
    id: string;
    title: string;
    /** Shown instead of the list when there's nothing saved yet (US-58 style empty state). */
    emptyMessage: string;
    isEmpty: boolean;
    /** Optional content above the list, e.g. the "add a goal" form. */
    header?: ReactNode;
    /** The <ListItem>s. */
    children?: ReactNode;
}

export function DashboardSection({ id, title, emptyMessage, isEmpty, header, children }: DashboardSectionProps) {
    const headingId = `${id}-heading`;
    return (
        <Box component="section" aria-labelledby={headingId}>
            <Typography id={headingId} variant="h6" component="h2" gutterBottom>
                {title}
            </Typography>
            {header}
            {isEmpty ? (
                <Typography color="text.secondary">{emptyMessage}</Typography>
            ) : (
                <Paper variant="outlined">
                    <List disablePadding>{children}</List>
                </Paper>
            )}
        </Box>
    );
}
