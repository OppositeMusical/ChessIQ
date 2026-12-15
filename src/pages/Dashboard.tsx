/**
 * Dashboard page (Epic 9, US-47): the logged-in user's saved content in one place.
 *
 *   ┌───────────────────────┬───────────────────────┐
 *   │ Favorite players      │ Bookmarked games      │   US-48/49, US-50
 *   ├───────────────────────┴───────────────────────┤
 *   │ Rating goals (form + progress bars)           │   US-52
 *   ├───────────────────────────────────────────────┤
 *   │ Saved comparisons (reused from Epic 8)        │   US-45
 *   └───────────────────────────────────────────────┘
 *
 * The route is wrapped in <ProtectedRoute> (App.tsx), so `session` is always set
 * here: logged-out visitors are sent to /login and brought back after logging in.
 *
 * Each section reads its own data from localStorage, keyed by session.userId, so
 * everything is still there after logging out and back in (US-51).
 */
import { Box, Grid, Stack, Typography } from "@mui/material";
import { useAuth } from "../hooks/useAuth";
import { FavoritePlayersSection } from "../components/dashboard/FavoritePlayersSection";
import { BookmarkedGamesSection } from "../components/dashboard/BookmarkedGamesSection";
import { RatingGoalsSection } from "../components/dashboard/RatingGoalsSection";
import { SavedComparisons } from "../components/compare/SavedComparisons";

export function Dashboard() {
    const { session } = useAuth();

    return (
        // No <main> here: AppLayout provides it.
        <Box component="section" sx={{ pb: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Welcome back, {session?.username}
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
                Your favorite players, bookmarked games, rating goals and saved comparisons.
            </Typography>

            <Stack spacing={4}>
                {/* Grid size: full width on phones (xs: 12), half width from "md" up (md: 6). */}
                <Grid container spacing={4}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <FavoritePlayersSection />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <BookmarkedGamesSection />
                    </Grid>
                </Grid>
                <RatingGoalsSection />
                <SavedComparisons />
            </Stack>
        </Box>
    );
}
