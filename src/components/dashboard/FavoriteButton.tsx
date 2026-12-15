/**
 * FavoriteButton: stars or un-stars a Lichess player for the logged-in user
 * (US-48 add, US-49 remove). Shown on the player profile page.
 *
 * When logged out it's a "Log in to favorite" link instead. `state.from` makes the
 * login page send the user back to this profile afterwards (see ProtectedRoute/Login).
 *
 * Same pattern as SaveComparisonButton: read the saved state once when the button
 * appears, then keep it in React state as the user clicks.
 */
import { useState } from "react";
import { Button } from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { addFavorite, isFavorite, removeFavorite } from "../../services/favoritesService";

interface FavoriteButtonProps {
    /** The player's Lichess username, as Lichess spells it. */
    username: string;
}

export function FavoriteButton({ username }: FavoriteButtonProps) {
    const { session } = useAuth();
    const location = useLocation();
    // The function form of useState reads localStorage only on the first render.
    const [favorite, setFavorite] = useState(() => (session ? isFavorite(session.userId, username) : false));

    if (!session) {
        return (
            <Button component={Link} to="/login" state={{ from: location }} variant="outlined" size="small" startIcon={<StarBorderIcon />}>
                Log in to favorite
            </Button>
        );
    }

    function toggle() {
        if (!session) return;
        // Write to storage first, then update React state so the button re-renders.
        if (favorite) {
            removeFavorite(session.userId, username);
        } else {
            addFavorite(session.userId, username);
        }
        setFavorite(!favorite);
    }

    return (
        <Button
            variant={favorite ? "contained" : "outlined"}
            size="small"
            startIcon={favorite ? <StarIcon /> : <StarBorderIcon />}
            onClick={toggle}
            // aria-pressed tells screen readers this is an on/off toggle, and which state it's in.
            aria-pressed={favorite}
        >
            {favorite ? "Favorited" : "Add to favorites"}
        </Button>
    );
}
