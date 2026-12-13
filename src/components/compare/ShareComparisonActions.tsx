/**
 * ShareComparisonActions: "Copy link" and "Print" buttons for a comparison (US-46).
 *
 * The comparison's URL (/compare?p1=...&p2=...) is the shareable report: anyone who
 * opens it sees the same comparison. Print uses the browser's print dialog, which can
 * also "Save as PDF". The navbar, form and buttons are hidden when printing.
 */
import { useState } from "react";
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Snackbar,
    TextField,
} from "@mui/material";
import LinkIcon from "@mui/icons-material/Link";
import PrintIcon from "@mui/icons-material/Print";
import { useLocation } from "react-router-dom";

export function ShareComparisonActions() {
    const location = useLocation();
    const [copied, setCopied] = useState(false);
    // Set when copying fails, so the user can copy the link by hand instead.
    const [manualCopyUrl, setManualCopyUrl] = useState<string | null>(null);

    // Built from the router's location, so it's the page the user is looking at.
    const url = `${window.location.origin}${location.pathname}${location.search}`;

    async function copyLink() {
        try {
            // The Clipboard API can be missing or blocked (e.g. on http:// sites);
            // both end up in the catch below.
            await navigator.clipboard.writeText(url);
            setCopied(true);
        } catch {
            setManualCopyUrl(url);
        }
    }

    return (
        <>
            <Button variant="outlined" startIcon={<LinkIcon />} onClick={copyLink}>
                Copy link
            </Button>
            <Button variant="outlined" startIcon={<PrintIcon />} onClick={() => window.print()}>
                Print
            </Button>

            {/* A short "Link copied" message at the bottom of the screen. */}
            <Snackbar
                open={copied}
                autoHideDuration={3000}
                onClose={() => setCopied(false)}
                message="Link copied to clipboard."
            />

            <Dialog open={manualCopyUrl !== null} onClose={() => setManualCopyUrl(null)} fullWidth>
                <DialogTitle>Copy this link</DialogTitle>
                <DialogContent>
                    <TextField
                        label="Comparison link"
                        value={manualCopyUrl ?? ""}
                        fullWidth
                        margin="dense"
                        // Selects the whole link when focused, ready for Ctrl+C.
                        onFocus={(event) => event.target.select()}
                        slotProps={{ htmlInput: { readOnly: true } }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setManualCopyUrl(null)}>Close</Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
