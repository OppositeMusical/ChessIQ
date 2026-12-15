/**
 * Favorites page (/favorites): only the favorite players list (US-48, US-49),
 * for a quick way to reach starred profiles. Protected like the dashboard.
 */
import { Box, Typography } from "@mui/material";
import { FavoritePlayersSection } from "../components/dashboard/FavoritePlayersSection";

export function Favorites() {
    return (
        <Box component="section" sx={{ pb: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Favorites
            </Typography>
            <FavoritePlayersSection />
        </Box>
    );
}
