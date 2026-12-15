/**
 * FavoritePlayersSection: the logged-in user's favorite players (US-48, US-49).
 * Each name links to that player's profile, and the trash button removes them.
 *
 * Shows nothing when logged out (the dashboard is protected anyway, but this keeps
 * the component safe to reuse elsewhere).
 */
import { useState } from "react";
import { IconButton, ListItem, ListItemButton, ListItemText } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { getFavorites, removeFavorite } from "../../services/favoritesService";
import { DashboardSection } from "./DashboardSection";

export function FavoritePlayersSection() {
    const { session } = useAuth();
    // Load the list once; removeFavorite returns the updated list, which we put
    // straight back into state, so storage and the screen always match.
    const [favorites, setFavorites] = useState(() => (session ? getFavorites(session.userId) : []));

    if (!session) return null;

    return (
        <DashboardSection
            id="favorites"
            title="Favorite players"
            isEmpty={favorites.length === 0}
            emptyMessage='No favorites yet. Open a player profile and click "Add to favorites".'
        >
            {favorites.map(({ username, addedAt }) => (
                <ListItem
                    key={username}
                    disablePadding
                    divider
                    secondaryAction={
                        <IconButton
                            edge="end"
                            aria-label={`Remove ${username} from favorites`}
                            onClick={() => setFavorites(removeFavorite(session.userId, username))}
                        >
                            <DeleteIcon />
                        </IconButton>
                    }
                >
                    {/* encodeURIComponent keeps odd characters from breaking the URL. */}
                    <ListItemButton component={Link} to={`/players/${encodeURIComponent(username)}`}>
                        <ListItemText primary={username} secondary={`Added ${new Date(addedAt).toLocaleDateString()}`} />
                    </ListItemButton>
                </ListItem>
            ))}
        </DashboardSection>
    );
}
