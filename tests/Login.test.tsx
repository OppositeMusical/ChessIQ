/**
 * Tests for the Login page (US-35: log in, US-38: validation messages).
 *
 * Each test renders <Login> inside a real AuthProvider and a MemoryRouter
 * (an in-memory router for tests), with stub pages for where the user can be
 * redirected, so we can check where the user ends up.
 */
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../src/context/AuthProvider';
import { Login } from '../src/pages/Login';
import { logout, register } from '../src/services/authService';

type Entry = string | { pathname: string; state: unknown };

// `entry` is the starting URL. Pass an object to simulate ProtectedRoute's
// redirect, which carries the page the user wanted in `state.from`.
function renderLogin(entry: Entry = '/login') {
    render(
        <MemoryRouter initialEntries={[entry]}>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/dashboard" element={<p>Dashboard page</p>} />
                    <Route path="/favorites" element={<p>Favorites page</p>} />
                </Routes>
            </AuthProvider>
        </MemoryRouter>,
    );
}

// Small helpers so each test reads like the steps a user would take.
const usernameInput = () => screen.getByLabelText('Username') as HTMLInputElement;
const passwordInput = () => screen.getByLabelText('Password') as HTMLInputElement;
const submitButton = () => screen.getByRole('button', { name: 'Log in' });

function fillIn(username: string, password: string) {
    fireEvent.change(usernameInput(), { target: { value: username } });
    fireEvent.change(passwordInput(), { target: { value: password } });
}

// Creates an account, then logs out so the test starts logged out.
async function createAccount(username = 'magnus', password = 'password1') {
    await register(username, password);
    logout();
}

describe('Login validation messages (US-38)', () => {
    it('shows no errors before the first submit', () => {
        renderLogin();
        fireEvent.change(usernameInput(), { target: { value: 'a' } });
        expect(screen.queryByText(/3-20 letters/)).toBeNull();
        expect(usernameInput().getAttribute('aria-invalid')).toBe('false');
    });

    it('shows a message for each empty field and focuses the first one', () => {
        renderLogin();
        fireEvent.click(submitButton());

        expect(screen.getByText('Username is required.')).toBeTruthy();
        expect(screen.getByText('Password is required.')).toBeTruthy();
        expect(usernameInput().getAttribute('aria-invalid')).toBe('true');
        expect(passwordInput().getAttribute('aria-invalid')).toBe('true');
        expect(document.activeElement).toBe(usernameInput());
    });

    it('links each error message to its input for screen readers', () => {
        renderLogin();
        fireEvent.click(submitButton());

        const usernameError = document.getElementById(
            usernameInput().getAttribute('aria-describedby') ?? '',
        );
        expect(usernameError?.textContent).toBe('Username is required.');
        expect(passwordInput().getAttribute('aria-describedby')).toContain('login-password-error');
    });

    it('rejects a username with invalid characters', () => {
        renderLogin();
        fillIn('bad name!', 'password1');
        fireEvent.click(submitButton());

        expect(screen.getByText(/3-20 letters/)).toBeTruthy();
        expect(document.activeElement).toBe(usernameInput());
    });

    it('focuses the password when only the password is invalid', () => {
        renderLogin();
        fillIn('magnus', 'short');
        fireEvent.click(submitButton());

        expect(screen.getByText(/at least 8 characters/)).toBeTruthy();
        expect(document.activeElement).toBe(passwordInput());
    });

    it('updates messages as the user fixes their input after submitting', () => {
        renderLogin();
        fireEvent.click(submitButton());
        expect(screen.getByText('Username is required.')).toBeTruthy();

        fireEvent.change(usernameInput(), { target: { value: 'magnus' } });
        expect(screen.queryByText('Username is required.')).toBeNull();
        // The password is still empty, so its message stays.
        expect(screen.getByText('Password is required.')).toBeTruthy();
    });

    it('lets the user submit again after a validation error', async () => {
        await createAccount();
        renderLogin();
        fireEvent.click(submitButton()); // Fails validation.
        expect((submitButton() as HTMLButtonElement).disabled).toBe(false);

        fillIn('magnus', 'password1');
        fireEvent.click(submitButton());
        expect(await screen.findByText('Dashboard page')).toBeTruthy();
    });
});

describe('Logging in (US-35)', () => {
    it('shows an error, clears the password and stays on /login for a wrong password', async () => {
        await createAccount();
        renderLogin();
        fillIn('magnus', 'wrongpassword');
        fireEvent.click(submitButton());

        const alert = await screen.findByRole('alert');
        expect(alert.textContent).toBe('Incorrect username or password.');
        expect(passwordInput().value).toBe('');
        expect(document.activeElement).toBe(passwordInput());
        expect(screen.queryByText('Dashboard page')).toBeNull();
    });

    it('shows the same error for an unknown username', async () => {
        renderLogin();
        fillIn('nobody', 'password1');
        fireEvent.click(submitButton());

        expect((await screen.findByRole('alert')).textContent).toBe('Incorrect username or password.');
    });

    it('hides the error once the user starts typing again', async () => {
        renderLogin();
        fillIn('nobody', 'password1');
        fireEvent.click(submitButton());
        await screen.findByRole('alert');

        fireEvent.change(passwordInput(), { target: { value: 'x' } });
        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('redirects to /dashboard after a successful login', async () => {
        await createAccount();
        renderLogin();
        fillIn('MAGNUS', 'password1'); // Usernames aren't case-sensitive.
        fireEvent.click(submitButton());

        expect(await screen.findByText('Dashboard page')).toBeTruthy();
    });

    it('returns the user to the page they originally asked for', async () => {
        await createAccount();
        renderLogin({ pathname: '/login', state: { from: { pathname: '/favorites' } } });
        fillIn('magnus', 'password1');
        fireEvent.click(submitButton());

        expect(await screen.findByText('Favorites page')).toBeTruthy();
    });

    it('sends an already logged-in user straight on', async () => {
        await register('magnus', 'password1'); // Still logged in.
        renderLogin();

        expect(screen.getByText('Dashboard page')).toBeTruthy();
        expect(screen.queryByLabelText('Username')).toBeNull();
    });
});

describe('Use demo account button', () => {
    const demoButton = () => screen.getByRole('button', { name: 'Use demo account' });

    it('creates the demo account the first time and logs in', async () => {
        renderLogin();
        fireEvent.click(demoButton());

        expect(await screen.findByText('Dashboard page')).toBeTruthy();
        expect(localStorage.getItem('chessiq:users')).toContain('"username":"demo"');
    });

    it('logs in to an existing demo account', async () => {
        await createAccount('demo', 'password1');
        renderLogin();
        fireEvent.click(demoButton());

        expect(await screen.findByText('Dashboard page')).toBeTruthy();
    });

    it('shows an error if "demo" was registered with a different password', async () => {
        await createAccount('demo', 'someoneElsesPassword');
        renderLogin();
        fireEvent.click(demoButton());

        expect((await screen.findByRole('alert')).textContent).toMatch(/demo account is unavailable/);
        expect(screen.queryByText('Dashboard page')).toBeNull();
    });
});
