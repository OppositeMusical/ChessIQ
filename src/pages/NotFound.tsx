/**
 * NotFound: shown for any URL that doesn't match a route (Epic 10, US-58).
 *
 * It used to be the "Coming soon." placeholder, which suggested the page would
 * exist later. It now says the page doesn't exist and gives two ways forward.
 */
import { Box, Button, Stack, Typography } from "@mui/material";
import { Link as RouterLink, useLocation } from "react-router-dom";

export function NotFound() {
    const { pathname } = useLocation();

    return (
        <Box component="section" sx={{ py: 5, textAlign: "center" }}>
            <Typography variant="h3" component="h1" gutterBottom>
                Page not found
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3, overflowWrap: "anywhere" }}>
                There's no page at {pathname}. Check the address, or try one of these:
            </Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "center" }}>
                <Button variant="contained" component={RouterLink} to="/">
                    Go to the home page
                </Button>
                <Button variant="outlined" component={RouterLink} to="/players">
                    Search for a player
                </Button>
            </Stack>
        </Box>
    );
}
