import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from '../src/context/AuthProvider';
import { ProtectedRoute } from '../src/routes/ProtectedRoute';
import { logout, register } from '../src/services/authService';

// Shows where the redirect said the user was originally going.
function LoginStub() {
    const location = useLocation();
    const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;
    return <p>Login page (from: {from ?? 'none'})</p>;
}

function renderAt(path: string) {
    render(
        <MemoryRouter initialEntries={[path]}>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<LoginStub />} />
                    <Route path="/" element={<p>Home</p>} />
                    <Route element={<ProtectedRoute />}>
                        <Route path="/dashboard" element={<p>Dashboard</p>} />
                        <Route path="/favorites" element={<p>Favorites</p>} />
                    </Route>
                </Routes>
            </AuthProvider>
        </MemoryRouter>,
    );
}

describe('ProtectedRoute (US-39)', () => {
    it.each(['/dashboard', '/favorites'])('redirects unauthenticated users from %s to /login', (path) => {
        renderAt(path);
        expect(screen.getByText(`Login page (from: ${path})`)).toBeTruthy();
    });

    it('does not guard public routes', () => {
        renderAt('/');
        expect(screen.getByText('Home')).toBeTruthy();
    });

    it('renders the protected page for an authenticated user', async () => {
        await register('demo', 'password1');
        renderAt('/dashboard');
        expect(screen.getByText('Dashboard')).toBeTruthy();
    });

    it('redirects again after logout', async () => {
        await register('demo', 'password1');
        logout();
        renderAt('/dashboard');
        expect(screen.getByText('Login page (from: /dashboard)')).toBeTruthy();
    });
});

describe('session persistence (US-37)', () => {
    it('keeps a stored session after a "refresh"', async () => {
        await register('demo', 'password1'); // writes the session to localStorage
        renderAt('/dashboard'); // a fresh AuthProvider is the same as a page reload
        expect(screen.getByText('Dashboard')).toBeTruthy();
    });

    it('treats a tampered session as logged out', () => {
        localStorage.setItem('chessiq:session', '{bad json');
        renderAt('/dashboard');
        expect(screen.getByText('Login page (from: /dashboard)')).toBeTruthy();
    });
});
