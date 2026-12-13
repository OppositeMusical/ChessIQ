/**
 * Compare page (Epic 8): compare two Lichess players.
 *
 * The two usernames live in the URL, e.g. /compare?p1=magnus&p2=hikaru, so
 * reloading, the Back button, saved comparisons and shared links all work.
 */
import { Box, Typography } from "@mui/material";
import { useSearchParams } from "react-router-dom";
import { ComparePlayersForm } from "../components/compare/ComparePlayersForm";
import { ComparisonResults } from "../components/compare/ComparisonResults";
import { SavedComparisons } from "../components/compare/SavedComparisons";
import { validateComparison } from "../services/comparisonService";

export function Compare() {
    const [searchParams, setSearchParams] = useSearchParams();
    const playerA = searchParams.get("p1")?.trim() ?? "";
    const playerB = searchParams.get("p2")?.trim() ?? "";

    // Only load a comparison when the URL holds two valid, different usernames.
    // (Someone could type anything into the address bar.)
    const hasComparison =
        playerA !== "" && playerB !== "" && Object.keys(validateComparison(playerA, playerB)).length === 0;

    return (
        // No <main> here: AppLayout provides it.
        <Box component="section" sx={{ pb: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Compare players
            </Typography>

            {/* The key resets the form's fields when the URL changes (e.g. Back). */}
            <ComparePlayersForm
                key={`form|${playerA}|${playerB}`}
                initialA={playerA}
                initialB={playerB}
                onCompare={(a, b) => setSearchParams({ p1: a, p2: b })}
            />

            {/* Show the comparison, or the saved list while no comparison is open. */}
            {hasComparison ? (
                <ComparisonResults key={`${playerA}|${playerB}`} playerA={playerA} playerB={playerB} />
            ) : (
                <SavedComparisons />
            )}
        </Box>
    );
}
