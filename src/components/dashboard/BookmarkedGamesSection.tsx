/**
 * BookmarkedGamesSection: the logged-in user's bookmarked games (US-50).
 * Each one links to the in-app game page (/games/:gameId) so it can be studied,
 * and the trash button removes the bookmark.
 */
import { useState } from "react";
import { IconButton, ListItem, ListItemButton, ListItemText } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { getBookmarks, removeBookmark } from "../../services/bookmarkService";
import type { GameBookmark } from "../../types/dashboard";
import { DashboardSection } from "./DashboardSection";

/** e.g. "blitz · 1-0 · Saved 14/12/2026". Leaves out whatever we don't know. */
function describe(bookmark: GameBookmark): string {
    return [bookmark.perf, bookmark.result, `Saved ${new Date(bookmark.savedAt).toLocaleDateString()}`]
        .filter(Boolean) // Drops undefined perf/result.
        .join(" · ");
}

export function BookmarkedGamesSection() {
    const { session } = useAuth();
    const [bookmarks, setBookmarks] = useState(() => (session ? getBookmarks(session.userId) : []));

    if (!session) return null;

    return (
        <DashboardSection
            id="bookmarks"
            title="Bookmarked games"
            isEmpty={bookmarks.length === 0}
            emptyMessage='No bookmarked games yet. Open a game and click "Bookmark game".'
        >
            {bookmarks.map((bookmark) => (
                <ListItem
                    key={bookmark.gameId}
                    disablePadding
                    divider
                    secondaryAction={
                        <IconButton
                            edge="end"
                            aria-label={`Remove bookmark ${bookmark.white} vs ${bookmark.black}`}
                            onClick={() => setBookmarks(removeBookmark(session.userId, bookmark.gameId))}
                        >
                            <DeleteIcon />
                        </IconButton>
                    }
                >
                    <ListItemButton component={Link} to={`/games/${encodeURIComponent(bookmark.gameId)}`}>
                        <ListItemText primary={`${bookmark.white} vs ${bookmark.black}`} secondary={describe(bookmark)} />
                    </ListItemButton>
                </ListItem>
            ))}
        </DashboardSection>
    );
}
