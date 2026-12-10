/**
 * Register page (US-34).
 *
 * Creates a new account in this browser and logs the user straight in. It reuses the
 * Login page's validation (validCredentials) and adds a "Confirm password" check.
 */
import { useRef, useState, type SubmitEvent } from "react";
import { Alert, Button, Card, Form, Spinner } from "react-bootstrap";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { MIN_PASSWORD_LENGTH, validCredentials } from "../services/authService";
import type { CredentialErrors } from "../types/auth";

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
    const from = (location.state as {from?: {pathname: string } } | null)?.from?.pathname ?? '/dashboard';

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
        <Card className="mx-auto" style={{ maxWidth: 420}}>
            <Card.Body>
                <h1 className="h3 mb-3">Create an account</h1>
                {formError && <Alert variant="danger">{formError}</Alert>}
                <Form noValidate onSubmit={handleSubmit}>
                    <Form.Group className="mb-3" controlId="register-username">
                        <Form.Label>Username</Form.Label>
                        <Form.Control
                            ref={usernameRef}
                            type="text"
                            autoComplete="username"
                            value={values.username}
                            onChange={(e) => handleChange('username', e.target.value)}
                            isInvalid={!!errors.username}
                            aria-invalid={!!errors.username}
                            aria-describedby={
                                errors.username ? 'register-username-error register-username-hint' : 'register-username-hint'
                            }
                        />
                        <Form.Control.Feedback type="invalid" id="register-username-error">
                            {errors.username}
                        </Form.Control.Feedback>
                        {/* Show the rules up front, so users don't have to guess. */}
                        <Form.Text id="register-username-hint">
                            3-20 characters in length. It can be letters, numbers, underscores or hyphens
                        </Form.Text>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="register-password">
                        <Form.Label>Password</Form.Label>
                        <Form.Control
                            ref={passwordRef}
                            type="password"
                            // "new-password" tells password managers to suggest a new password.
                            autoComplete="new-password"
                            value={values.password}
                            onChange={(e) => handleChange('password', e.target.value)}
                            isInvalid={!!errors.password}
                            aria-invalid={!!errors.password}
                            aria-describedby={
                                errors.password ? 'register-password-error register-password-hint' : 'register-password-hint'
                            }
                        />
                        <Form.Control.Feedback type="invalid" id="register-password-error">
                            {errors.password}
                        </Form.Control.Feedback>
                        <Form.Text id="register-password-hint">
                            At least {MIN_PASSWORD_LENGTH} characters. Demo app: don't use a real password.
                        </Form.Text>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="register-confirm-password">
                        <Form.Label>Confirm password</Form.Label>
                        <Form.Control
                            ref={confirmRef}
                            type="password"
                            autoComplete="new-password"
                            value={values.confirmPassword}
                            onChange={(e) => handleChange('confirmPassword', e.target.value)}
                            isInvalid={!!errors.confirmPassword}
                            aria-invalid={!!errors.confirmPassword}
                            aria-describedby={errors.confirmPassword ? 'register-confirm-password-error' : undefined}
                        />
                        <Form.Control.Feedback type="invalid" id="register-confirm-password-error">
                            {errors.confirmPassword}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Button type="submit" className="w-100" disabled={submitting}>
                        {submitting ? (
                            <>
                                <Spinner size="sm" aria-hidden="true" className="me-2" />
                                Creating account...
                            </>
                        ) : (
                            'Create account'
                        )}
                    </Button>
                </Form>
                {/* Pass location.state along, so if a protected page sent the user here,
                    switching to Log in still returns them to that page afterwards. */}
                <p className="mt-3 mb-0 text-center">
                    Already have an account? <Link to="/login" state={location.state}>Log in</Link>
                </p>
            </Card.Body>
        </Card>
    )
}