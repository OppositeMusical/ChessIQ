/**
 * SavedComparisons: the logged-in user's saved comparisons, each a link that opens
 * it again (US-45). Shows nothing when logged out.
 */
import { useState } from "react";
import { Box, IconButton, List, ListItem, ListItemButton, ListItemText, Paper, Typography } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { getSavedComparisons, removeSavedComparison } from "../../services/savedComparisonService";

export function SavedComparisons() {
    const { session } = useAuth();
    const [items, setItems] = useState(() => (session ? getSavedComparisons(session.userId) : []));

    if (!session) return null;

    return (
        <Box component="section" aria-labelledby="saved-heading">
            <Typography id="saved-heading" variant="h6" component="h2" gutterBottom>
                Saved comparisons
            </Typography>

            {items.length === 0 ? (
                <Typography color="text.secondary">
                    Nothing saved yet. Compare two players, then click "Save comparison".
                </Typography>
            ) : (
                <Paper variant="outlined">
                    <List disablePadding>
                        {items.map(({ playerA, playerB, savedAt }) => (
                            <ListItem
                                key={`${playerA}|${playerB}`}
                                disablePadding
                                divider
                                secondaryAction={
                                    <IconButton
                                        edge="end"
                                        aria-label={`Remove ${playerA} vs ${playerB}`}
                                        onClick={() => setItems(removeSavedComparison(session.userId, playerA, playerB))}
                                    >
                                        <DeleteIcon />
                                    </IconButton>
                                }
                            >
                                {/* URLSearchParams builds "p1=...&p2=..." and escapes any odd characters. */}
                                <ListItemButton component={Link} to={`/compare?${new URLSearchParams({ p1: playerA, p2: playerB })}`}>
                                    <ListItemText
                                        primary={`${playerA} vs ${playerB}`}
                                        secondary={`Saved ${new Date(savedAt).toLocaleDateString()}`}
                                    />
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>
                </Paper>
            )}
        </Box>
    );
}
