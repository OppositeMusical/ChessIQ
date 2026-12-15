/**
 * BookmarkGameButton: bookmarks or un-bookmarks a Lichess game for the logged-in
 * user (US-50).
 *
 * It's deliberately self-contained so any game page can drop it in, e.g. in the
 * game viewer or on each row of the game history list (Epic 4/5):
 *
 *   <BookmarkGameButton game={{ gameId: game.id, white: "Magnus", black: "Hikaru", result: "1-0", perf: "blitz" }} />
 *
 * It saves a summary as well as the id, so the dashboard can list bookmarks
 * without downloading each game from Lichess again.
 */
import { useState } from "react";
import { Button } from "@mui/material";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { addBookmark, isBookmarked, removeBookmark, type GameToBookmark } from "../../services/bookmarkService";

interface BookmarkGameButtonProps {
    game: GameToBookmark;
}

export function BookmarkGameButton({ game }: BookmarkGameButtonProps) {
    const { session } = useAuth();
    const location = useLocation();
    const [bookmarked, setBookmarked] = useState(() => (session ? isBookmarked(session.userId, game.gameId) : false));

    if (!session) {
        return (
            <Button component={Link} to="/login" state={{ from: location }} variant="outlined" size="small" startIcon={<BookmarkBorderIcon />}>
                Log in to bookmark
            </Button>
        );
    }

    function toggle() {
        if (!session) return;
        if (bookmarked) {
            removeBookmark(session.userId, game.gameId);
        } else {
            addBookmark(session.userId, game);
        }
        setBookmarked(!bookmarked);
    }

    return (
        <Button
            variant={bookmarked ? "contained" : "outlined"}
            size="small"
            startIcon={bookmarked ? <BookmarkIcon /> : <BookmarkBorderIcon />}
            onClick={toggle}
            aria-pressed={bookmarked}
        >
            {bookmarked ? "Bookmarked" : "Bookmark game"}
        </Button>
    );
}
