/**
 * ComparePlayersForm: the two username fields and the Compare button (US-40).
 *
 * It only validates. When both names are valid it calls onCompare, and the Compare
 * page puts the names in the URL, which starts loading the comparison.
 */
import { useRef, useState, type SubmitEvent } from "react";
import { Box, Button, IconButton, Stack, Tooltip } from "@mui/material";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import { FormTextField } from "../common/FormTextField";
import { validateComparison, type ComparisonErrors } from "../../services/comparisonService";

interface ComparePlayersFormProps {
    initialA: string;
    initialB: string;
    onCompare: (playerA: string, playerB: string) => void;
}

export function ComparePlayersForm({ initialA, initialB, onCompare }: ComparePlayersFormProps) {
    const [playerA, setPlayerA] = useState(initialA);
    const [playerB, setPlayerB] = useState(initialB);
    const [errors, setErrors] = useState<ComparisonErrors>({});
    // Like Login: only re-validate while typing after the first submit.
    const [submitted, setSubmitted] = useState(false);

    const playerARef = useRef<HTMLInputElement>(null);
    const playerBRef = useRef<HTMLInputElement>(null);

    function update(nextA: string, nextB: string) {
        setPlayerA(nextA);
        setPlayerB(nextB);
        if (submitted) setErrors(validateComparison(nextA, nextB));
    }

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setSubmitted(true);

        const found = validateComparison(playerA, playerB);
        setErrors(found);
        if (found.playerA) { playerARef.current?.focus(); return; }
        if (found.playerB) { playerBRef.current?.focus(); return; }

        onCompare(playerA.trim(), playerB.trim());
    }

    return (
        // displayPrint: "none" leaves the form out of printed reports (US-46).
        <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mb: 3, displayPrint: "none" }}>
            {/* Side by side on wider screens, stacked on phones. */}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 0, sm: 2 }} sx={{ alignItems: { sm: "flex-start" } }}>
                <FormTextField
                    id="compare-player-a"
                    label="First player"
                    inputRef={playerARef}
                    autoComplete="off"
                    value={playerA}
                    onChange={(e) => update(e.target.value, playerB)}
                    error={errors.playerA}
                />
                <Tooltip title="Swap players">
                    <IconButton
                        type="button"
                        aria-label="Swap players"
                        onClick={() => update(playerB, playerA)}
                        sx={{ alignSelf: "center", mt: { sm: 2 } }}
                    >
                        <SwapHorizIcon />
                    </IconButton>
                </Tooltip>
                <FormTextField
                    id="compare-player-b"
                    label="Second player"
                    inputRef={playerBRef}
                    autoComplete="off"
                    value={playerB}
                    onChange={(e) => update(playerA, e.target.value)}
                    error={errors.playerB}
                />
            </Stack>
            <Button type="submit" variant="contained" sx={{ mt: 1 }}>
                Compare
            </Button>
        </Box>
    );
}
