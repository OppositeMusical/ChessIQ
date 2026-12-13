/**
 * Login page (US-35, US-38).
 *
 * A username/password form that:
 *  - checks the input with validCredentials() and shows a message under each bad field,
 *  - shows "Incorrect username or password." if login() fails,
 *  - sends the user back to the page they were trying to open once they're logged in.
 */

import { useRef, useState, type SubmitEvent} from "react";
import { Alert, Box, Button, Card, CardContent, Divider, Link as MuiLink, Typography } from "@mui/material";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { validCredentials } from "../services/authService";
import { FormTextField } from "../components/common/FormTextField";
import type { CredentialErrors } from "../types/auth";

export function Login(){
    const {isAuthenticated, login, register} = useAuth();
    const location = useLocation();
    // If ProtectedRoute sent the user here, it saved the page they wanted in
    // location.state.from. Otherwise, fall back to the dashboard.
    // `search` keeps a query string such as ?p1=magnus&p2=hikaru (US-45).
    const fromLocation = (location.state as { from?: { pathname: string; search?: string } } | null)?.from;
    const from = fromLocation ? fromLocation.pathname + (fromLocation.search ?? '') : '/dashboard';


    // Controlled inputs: React state is the source of truth for what's typed.
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    // Per-field validation messages (US-38). {} = no errors.
    const [errors, setErrors] = useState<CredentialErrors>({});
    // Message from a failed login attempt (shown in an Alert).
    const [formError, setFormError] = useState('');
    // Becomes true after the first submit. From then on we re-validate as the user types.
    const [submitted, setSubmitted] = useState(false);
    // True while login() is running, to disable the button and prevent double submits.
    const [submitting, setSubmitting] = useState(false);

    // Refs give direct access to the <input> elements so we can move keyboard focus.
    const usernameRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);


    // Already logged in (or just logged in successfully): leave the login page.
    // This must come AFTER all the hooks above, because hooks must run in the same
    // order on every render.

    if(isAuthenticated) {
        return <Navigate to={from} replace />;
    }

    function handleUsernameChange(value: string) {
        setUsername(value);
        setFormError(''); // The old "incorrect password" message no longer applies.
        if (submitted){
            setErrors(validCredentials(value, password));
        }
    }

    function handlePasswordChange(value: string){
        setPassword(value);
        setFormError('');
        if(submitted){
            setErrors(validCredentials(username, value));
        }
    }

    async function handleSubmit(event:SubmitEvent<HTMLFormElement>) {

        event.preventDefault();
        setSubmitted(true);
        setFormError('');

        const found = validCredentials(username, password);
        setErrors(found);
        // Move focus to the first bad field so keyboard and screen-reader users land
        // on the problem.
        if (found.username) {
            usernameRef.current?.focus(); return;
        }

        if (found.password) {
            passwordRef.current?.focus(); return;
        }

        setSubmitting(true);
        const result = await login(username, password);
        if(!result.ok) {
            setFormError(result.error);
            setPassword('');   // Clear the wrong password, as most sites do.
            setSubmitting(false);
            passwordRef.current?.focus();
        }
        // On success there's nothing to do here: AuthProvider sets isAuthenticated,
        // this component re-renders, and the <Navigate> above redirects.
    }

    // Logs in to a shared demo account, creating it first if this browser doesn't have it.
    // (Named handle…, not use…, because a function starting with "use" counts as a hook.)
    async function handleDemoLogin() {
        setFormError('');
        const result = await login('demo', 'password1');
        if(!result.ok) {
            const created = await register('demo', 'password1');
            // Only fails if someone registered "demo" in this browser with another password.
            if (!created.ok) {
                setFormError('The demo account is unavailable in this browser. Please log in or register instead.');
            }
        }
        
    }

    return (
        // A centered card no wider than 420px. No <main> here: AppLayout provides it.
        <Card variant="outlined" sx={{ maxWidth: 420, mx: "auto" }}>
            <CardContent>
                <Typography variant="h5" component="h1" gutterBottom>Log in</Typography>
                {/* Alert has role="alert", so screen readers announce it as soon as it appears. */}
                {formError && <Alert severity="error" sx={{ mb: 1 }}>{formError}</Alert>}

                {/* noValidate turns off the browser's own validation pop-ups, so ours are the only ones. */}
                <Box component="form" noValidate onSubmit={handleSubmit}>
                    {/* FormTextField links the label to the input, shows `error` under the field
                        in red, and points aria-describedby at the error and hint. */}
                    <FormTextField
                        id="login-username"
                        label="Username"
                        inputRef={usernameRef}
                        type="text"
                        autoComplete="username"
                        value={username}
                        onChange={(e) => handleUsernameChange(e.target.value)}
                        error={errors.username}
                    />

                    <FormTextField
                        id="login-password"
                        label="Password"
                        inputRef={passwordRef}
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => handlePasswordChange(e.target.value)}
                        error={errors.password}
                        hint="Demo app: Don't use a real password."
                    />

                    {/* `loading` shows a spinner and disables the button, so it can't be
                        clicked twice. */}
                    <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        sx={{ mt: 2 }}
                        loading={submitting}
                        loadingPosition="start"
                    >
                        {submitting ? 'Logging in...' : 'Log in'}
                    </Button>
                </Box>

                <Divider sx={{ my: 2 }} />
                <Button type="button" variant="outlined" color="secondary" fullWidth onClick={handleDemoLogin}>
                    Use demo account
                </Button>
                {/* Pass location.state along so the "return to the page you wanted" redirect still works.
                    component={Link} gives MUI's link styling with React Router navigation. */}
                <Typography sx={{ mt: 2, textAlign: "center" }}>
                    New to ChessIQ?{' '}
                    <MuiLink component={Link} to="/register" state={location.state}>Create an account</MuiLink>
                </Typography>
            </CardContent>
        </Card>
    )
}
