/**
 * Tests for the Register page (US-34).
 *
 * Like Login.test.tsx, each test renders the real page inside AuthProvider and a
 * MemoryRouter, with stub pages to show where the user ends up. Login is also
 * rendered so the links between the two pages can be tested.
 */
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../src/context/AuthProvider';
import { Login } from '../src/pages/Login';
import { Register } from '../src/pages/Register';
import { getSession, login, logout, register } from '../src/services/authService';

type Entry = string | { pathname: string; state: unknown };

function renderAt(entry: Entry = '/register') {
    render(
        <MemoryRouter initialEntries={[entry]}>
            <AuthProvider>
                <Routes>
                    <Route path="/register" element={<Register />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/dashboard" element={<p>Dashboard page</p>} />
                    <Route path="/favorites" element={<p>Favorites page</p>} />
                </Routes>
            </AuthProvider>
        </MemoryRouter>,
    );
}

// Simulates ProtectedRoute's redirect, which remembers the page the user wanted.
const fromFavorites = (pathname: string) => ({ pathname, state: { from: { pathname: '/favorites' } } });

const usernameInput = () => screen.getByLabelText('Username') as HTMLInputElement;
const passwordInput = () => screen.getByLabelText('Password') as HTMLInputElement;
const confirmInput = () => screen.getByLabelText('Confirm password') as HTMLInputElement;
const submitButton = () => screen.getByRole('button', { name: 'Create account' });

function fillIn(username: string, password: string, confirmPassword: string) {
    fireEvent.change(usernameInput(), { target: { value: username } });
    fireEvent.change(passwordInput(), { target: { value: password } });
    fireEvent.change(confirmInput(), { target: { value: confirmPassword } });
}

describe('Register validation messages', () => {
    it('shows the username and password rules before anything is typed', () => {
        renderAt();
        // Find each hint through the input's aria-describedby, which also checks that
        // screen readers read the hint with the field. Only the key facts are matched,
        // so the wording can change.
        const hintFor = (input: HTMLElement) =>
            document.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent ?? '';
        expect(hintFor(usernameInput())).toMatch(/3-20/);
        expect(hintFor(passwordInput())).toMatch(/8 characters/);
    });

    it('shows a message for every empty field and focuses the first one', () => {
        renderAt();
        fireEvent.click(submitButton());

        expect(screen.getByText('Username is required.')).toBeTruthy();
        expect(screen.getByText('Password is required.')).toBeTruthy();
        expect(screen.getByText(/Please confirm your password/)).toBeTruthy();
        expect(usernameInput().getAttribute('aria-invalid')).toBe('true');
        expect(confirmInput().getAttribute('aria-invalid')).toBe('true');
        expect(document.activeElement).toBe(usernameInput());
    });

    it('rejects a password that is too short and focuses it', () => {
        renderAt();
        fillIn('magnus', 'short', 'short');
        fireEvent.click(submitButton());

        expect(screen.getAllByText(/at least 8 characters/).length).toBeGreaterThan(0);
        expect(passwordInput().getAttribute('aria-invalid')).toBe('true');
        expect(document.activeElement).toBe(passwordInput());
    });

    it("rejects passwords that don't match and focuses the confirm field", () => {
        renderAt();
        fillIn('magnus', 'password1', 'password2');
        fireEvent.click(submitButton());

        expect(screen.getByText('Passwords do not match.')).toBeTruthy();
        expect(document.activeElement).toBe(confirmInput());
        expect(getSession()).toBeNull(); // Nothing was registered.
    });

    it('updates messages as the user fixes their input after submitting', () => {
        renderAt();
        fillIn('magnus', 'password1', 'password2');
        fireEvent.click(submitButton());
        expect(screen.getByText('Passwords do not match.')).toBeTruthy();

        fireEvent.change(confirmInput(), { target: { value: 'password1' } });
        expect(screen.queryByText('Passwords do not match.')).toBeNull();
    });

    it('re-checks the confirm field when the first password changes', () => {
        renderAt();
        // Passwords match, but the username is invalid, so the submit fails validation.
        fillIn('ab', 'password1', 'password1');
        fireEvent.click(submitButton());
        expect(screen.queryByText('Passwords do not match.')).toBeNull();

        // Changing only the FIRST password should flag the confirm field right away.
        // (This checks handleChange validates the new values, not the previous ones.)
        fireEvent.change(passwordInput(), { target: { value: 'password2' } });
        expect(screen.getByText('Passwords do not match.')).toBeTruthy();
    });

    it('lets the user submit again after a validation error', async () => {
        renderAt();
        fireEvent.click(submitButton()); // Fails validation.
        expect((submitButton() as HTMLButtonElement).disabled).toBe(false);

        fillIn('magnus', 'password1', 'password1');
        fireEvent.click(submitButton());
        expect(await screen.findByText('Dashboard page')).toBeTruthy();
    });
});

describe('Creating an account (US-34)', () => {
    it('registers, logs the user in and redirects to /dashboard', async () => {
        renderAt();
        fillIn('magnus', 'password1', 'password1');
        fireEvent.click(submitButton());

        expect(await screen.findByText('Dashboard page')).toBeTruthy();
        expect(getSession()?.username).toBe('magnus');
    });

    it('saves the account so the user can log in again later', async () => {
        renderAt();
        fillIn('magnus', 'password1', 'password1');
        fireEvent.click(submitButton());
        await screen.findByText('Dashboard page');

        logout();
        expect((await login('magnus', 'password1')).ok).toBe(true);
    });

    it('returns the user to the page they originally asked for', async () => {
        renderAt(fromFavorites('/register'));
        fillIn('magnus', 'password1', 'password1');
        fireEvent.click(submitButton());

        expect(await screen.findByText('Favorites page')).toBeTruthy();
    });

    it('shows an error and stays on the page when the username is taken (any case)', async () => {
        await register('magnus', 'password1');
        logout();
        renderAt();
        fillIn('MAGNUS', 'password2', 'password2');
        fireEvent.click(submitButton());

        expect((await screen.findByRole('alert')).textContent).toBe('That username is already taken.');
        expect(document.activeElement).toBe(usernameInput());
        expect(screen.queryByText('Dashboard page')).toBeNull();
        expect(getSession()).toBeNull();
    });

    it('hides the "taken" error once the user changes the username', async () => {
        await register('magnus', 'password1');
        logout();
        renderAt();
        fillIn('magnus', 'password1', 'password1');
        fireEvent.click(submitButton());
        await screen.findByRole('alert');

        fireEvent.change(usernameInput(), { target: { value: 'magnus2' } });
        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('sends an already logged-in user straight on', async () => {
        await register('magnus', 'password1'); // Still logged in.
        renderAt();

        expect(screen.getByText('Dashboard page')).toBeTruthy();
        expect(screen.queryByLabelText('Confirm password')).toBeNull();
    });
});

describe('Links between Log in and Register', () => {
    it('goes from Register to Log in', () => {
        renderAt();
        fireEvent.click(screen.getByRole('link', { name: 'Log in' }));
        expect(screen.getByRole('heading', { name: 'Log in' })).toBeTruthy();
    });

    it('goes from Log in to Register', () => {
        renderAt('/login');
        fireEvent.click(screen.getByRole('link', { name: 'Create an account' }));
        expect(screen.getByRole('heading', { name: 'Create an account' })).toBeTruthy();
    });

    it('keeps the "return to" page when switching from Log in to Register', async () => {
        renderAt(fromFavorites('/login'));
        fireEvent.click(screen.getByRole('link', { name: 'Create an account' }));

        fillIn('magnus', 'password1', 'password1');
        fireEvent.click(submitButton());
        expect(await screen.findByText('Favorites page')).toBeTruthy();
    });

    it('keeps the "return to" page when switching from Register to Log in', async () => {
        await register('magnus', 'password1');
        logout();
        renderAt(fromFavorites('/register'));
        fireEvent.click(screen.getByRole('link', { name: 'Log in' }));

        fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'magnus' } });
        fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password1' } });
        fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
        expect(await screen.findByText('Favorites page')).toBeTruthy();
    });
});
