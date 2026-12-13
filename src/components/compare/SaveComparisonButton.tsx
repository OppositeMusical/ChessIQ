/**
 * SaveComparisonButton: saves the current comparison for the logged-in user (US-45).
 * When logged out it links to Log in, which then brings the user back here.
 */
import { useState } from "react";
import { Button } from "@mui/material";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
    isComparisonSaved,
    removeSavedComparison,
    saveComparison,
} from "../../services/savedComparisonService";

interface SaveComparisonButtonProps {
    playerA: string;
    playerB: string;
}

export function SaveComparisonButton({ playerA, playerB }: SaveComparisonButtonProps) {
    const { session } = useAuth();
    const location = useLocation();
    // Read once when the button appears; after that, clicking keeps it up to date.
    const [saved, setSaved] = useState(() =>
        session ? isComparisonSaved(session.userId, playerA, playerB) : false,
    );

    if (!session) {
        // `from` includes the ?p1=&p2= query, so Login returns to this exact comparison.
        return (
            <Button component={Link} to="/login" state={{ from: location }} variant="outlined" startIcon={<BookmarkBorderIcon />}>
                Log in to save
            </Button>
        );
    }

    function toggle() {
        if (!session) return;
        if (saved) {
            removeSavedComparison(session.userId, playerA, playerB);
        } else {
            saveComparison(session.userId, playerA, playerB);
        }
        setSaved(!saved);
    }

    return (
        <Button
            variant={saved ? "contained" : "outlined"}
            startIcon={saved ? <BookmarkIcon /> : <BookmarkBorderIcon />}
            onClick={toggle}
        >
            {saved ? "Remove from saved" : "Save comparison"}
        </Button>
    );
}
