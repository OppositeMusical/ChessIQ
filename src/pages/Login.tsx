/**
 * Login page (US-35, US-38).
 *
 * A username/password form that:
 *  - checks the input with validCredentials() and shows a message under each bad field,
 *  - shows "Incorrect username or password." if login() fails,
 *  - sends the user back to the page they were trying to open once they're logged in.
 */

import { useRef, useState, type SubmitEvent} from "react";
import{ Alert, Button, Card, Form, Spinner} from "react-bootstrap";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { validCredentials } from "../services/authService";
import type { CredentialErrors } from "../types/auth";

export function Login(){
    const {isAuthenticated, login, register} = useAuth();
    const location = useLocation();
    // If ProtectedRoute sent the user here, it saved the page they wanted in
    // location.state.from. Otherwise, fall back to the dashboard.
    const from = (location.state as {from?: {pathname: string} } | null)?.from?.pathname ?? '/dashboard';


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
        <Card className="mx-auto" style={{maxWidth: 420}}>
            <Card.Body>
                <h1 className="h3 mb-3">Log in</h1>
                {/* Alert has role="alert", so screen readers announce it as soon as it appears. */}
                {formError && <Alert variant="danger">{formError}</Alert>}

                {/* noValidate turns off the browser's own validation pop-ups, so ours are the only ones. */}
                <Form noValidate onSubmit={handleSubmit}>
                    {/* controlId sets the input's id AND the label's htmlFor, linking them. */}
                    <Form.Group className="mb-3" controlId="login-username">
                        <Form.Label>Username</Form.Label>
                        <Form.Control
                            ref={usernameRef}
                            type="text"
                            autoComplete="username"
                            value={username}
                            onChange={(e) => handleUsernameChange(e.target.value)}
                            // isInvalid adds Bootstrap's red border and shows the Feedback below.
                            isInvalid={!!errors.username}
                            // Tell screen readers the field is invalid and which text explains why.
                            aria-invalid={!!errors.username}
                            aria-describedby={errors.username ? 'login-username-error' : undefined} 
                        />
                        <Form.Control.Feedback type="invalid" id="login-username-error">
                            {errors.username}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="login-password">
                        <Form.Label>Password</Form.Label>
                        <Form.Control
                            ref={passwordRef}
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => handlePasswordChange(e.target.value)}
                            isInvalid={!!errors.password}
                            aria-invalid={!!errors.password}
                            aria-describedby={
                                errors.password ? 'login-password-error login-password-hint' : 'login-password-hint'
                            }
                        />
                        <Form.Control.Feedback type="invalid" id="login-password-error">
                            {errors.password}
                        </Form.Control.Feedback>
                        <Form.Text id="login-password-hint">
                            Demo app: Don't use a real password.
                        </Form.Text>
                    </Form.Group>
                    
                    <Button type="submit" className="w-100" disabled={submitting}>
                        {submitting ? (
                            <>
                                {/* aria-hidden: the "Logging in…" text already says what's happening. */}
                                <Spinner size="sm" aria-hidden="true" className="me-2"/>
                                Logging in...
                            </>
                        ) : (
                            'Log in'
                        )}
                    </Button>
                </Form>
                
                <hr />
                <Button type="button" variant="outline-secondary" className="w-100" onClick={handleDemoLogin}>
                    Use demo account
                </Button>
                {/* Pass location.state along so the "return to the page you wanted" redirect still works. */}
                <p className="mt-3 mb-0 text-center">
                    New to ChessIQ? <Link to="/register" state={location.state}>Create an account</Link>
                </p>
            </Card.Body>
        </Card>
    )












}