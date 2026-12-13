/**
 * PlaceholderPage: a temporary stand-in for pages that haven't been built yet.
 *
 * App.tsx uses it for every route that doesn't have a real page so that navigation
 * works end to end. Each developer replaces it with their own page component
 * when they build that feature.
 */
import { Box, Typography } from "@mui/material";

export function PlaceholderPage({ title }: { title: string }) {
    return (
        // A <section>, not <main>: AppLayout already wraps every page in <main>.
        // py: 5 = vertical padding of 5 theme spacing units (5 × 8px).
        <Box component="section" sx={{ py: 5, textAlign: "center" }}>
            {/* variant sets the look (a large heading); component keeps it a real <h1>. */}
            <Typography variant="h3" component="h1" gutterBottom>
                {title}
            </Typography>
            <Typography variant="h6" component="p" color="text.secondary">
                Coming soon.
            </Typography>
        </Box>
    );
}
