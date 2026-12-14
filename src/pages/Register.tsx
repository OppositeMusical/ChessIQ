/**
 * Register page (US-34).
 *
 * Creates a new account in this browser and logs the user straight in. It reuses the
 * Login page's validation (validCredentials) and adds a "Confirm password" check.
 */
import { useRef, useState, type SubmitEvent } from "react";
import { Alert, Box, Button, Card, CardContent, Link as MuiLink, Typography } from "@mui/material";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { MIN_PASSWORD_LENGTH, validCredentials } from "../services/authService";
import type { CredentialErrors } from "../types/auth";
import { FormTextField } from "../components/common/FormTextField";

// The form's three fields, kept together in one state object.
interface RegisterValues {
    username: string;
    password: string;
    confirmPassword: string;
}

// Login's error type plus one more field. `&` combines two types into one.
type RegisterErrors = CredentialErrors & {confirmPassword?: string};

// Lives outside the component because it doesn't use any React state:
// it's a plain function from form values to error messages.
function validateRegistration(values: RegisterValues): RegisterErrors {
    const errors: RegisterErrors = validCredentials(values.username, values.password);
    if (!values.confirmPassword){
        errors.confirmPassword = 'Please confirm your password';
    }
    else if ( values.confirmPassword !== values.password){
        errors.confirmPassword = 'Passwords do not match.';
    }
    return errors;
}

export function Register() {
    const {isAuthenticated, register } = useAuth();
    const location = useLocation();
    // Same as Login: return to the page the user originally wanted, or the dashboard.
    // `search` keeps a query string such as ?p1=magnus&p2=hikaru (US-45).
    const fromLocation = (location.state as { from?: { pathname: string; search?: string } } | null)?.from;
    const from = fromLocation ? fromLocation.pathname + (fromLocation.search ?? '') : '/dashboard';

    const [values, setValues] = useState<RegisterValues>({ username: '', password: '', confirmPassword: ''});
    const [errors, setErrors] = useState<RegisterErrors>({});
    const [formError, setFormError] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const usernameRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);
    const confirmRef = useRef<HTMLInputElement>(null);

    // Already logged in, or just registered (register() also logs in): leave this page.
    if (isAuthenticated) {
        return <Navigate to={from} replace />
    }


    // One handler for every field. `keyof RegisterValues` only allows
    // 'username' | 'password' | 'confirmPassword', so a typo is a compile error.

    function handleChange(field: keyof RegisterValues, value: string) {
        // Copy the current values and overwrite one. [field] uses the variable's
        // value as the property name.
        const next = {...values, [field]: value};
        setValues(next);
        setFormError('');
        // Validate `next`, not `values`: state updates don't apply until the next
        // render, so `values` still has the old text here.
        if (submitted) setErrors(validateRegistration(next));
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setSubmitted(true);
        setFormError('');

        const found = validateRegistration(values);
        setErrors(found);
        // Focus the first field with a problem.
        if(found.username) {usernameRef.current?.focus(); return;}
        if (found.password) { passwordRef.current?.focus(); return; }
        if (found.confirmPassword) { confirmRef.current?.focus(); return; }
        
        setSubmitting(true);
        const result = await register(values.username, values.password);
        if(!result.ok){
            // After validation passes, the only failure left is "That username is already taken."
            setFormError(result.error);
            setSubmitting(false);
            usernameRef.current?.focus();
        }
        // On success, <Navigate> above redirects once isAuthenticated becomes true.
    }

    return (
        <Card variant="outlined" sx={{ maxWidth: 420, mx: "auto" }}>
            <CardContent>
                <Typography variant="h5" component="h1" gutterBottom>Create an account</Typography>
                {formError && <Alert severity="error" sx={{ mb: 1 }}>{formError}</Alert>}
                <Box component="form" noValidate onSubmit={handleSubmit}>
                    {/* The hints show the rules up front, so users don't have to guess. */}
                    <FormTextField
                        id="register-username"
                        label="Username"
                        inputRef={usernameRef}
                        type="text"
                        autoComplete="username"
                        value={values.username}
                        onChange={(e) => handleChange('username', e.target.value)}
                        error={errors.username}
                        hint="3-20 characters in length. It can be letters, numbers, underscores or hyphens"
                    />

                    <FormTextField
                        id="register-password"
                        label="Password"
                        inputRef={passwordRef}
                        type="password"
                        // "new-password" tells password managers to suggest a new password.
                        autoComplete="new-password"
                        value={values.password}
                        onChange={(e) => handleChange('password', e.target.value)}
                        error={errors.password}
                        hint={`At least ${MIN_PASSWORD_LENGTH} characters. Demo app: don't use a real password.`}
                    />

                    <FormTextField
                        id="register-confirm-password"
                        label="Confirm password"
                        inputRef={confirmRef}
                        type="password"
                        autoComplete="new-password"
                        value={values.confirmPassword}
                        onChange={(e) => handleChange('confirmPassword', e.target.value)}
                        error={errors.confirmPassword}
                    />

                    <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        sx={{ mt: 2 }}
                        loading={submitting}
                        loadingPosition="start"
                    >
                        {submitting ? 'Creating account...' : 'Create account'}
                    </Button>
                </Box>
                {/* Pass location.state along, so if a protected page sent the user here,
                    switching to Log in still returns them to that page afterwards. */}
                <Typography sx={{ mt: 2, textAlign: "center" }}>
                    Already have an account?{' '}
                    <MuiLink component={Link} to="/login" state={location.state}>Log in</MuiLink>
                </Typography>
            </CardContent>
        </Card>
    )
}
