import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { AuthProvider } from '../src/context/AuthProvider';
import { useAuth } from '../src/hooks/useAuth';
import { getSession } from '../src/services/authService';

// A tiny consumer that exercises everything useAuth() exposes.
function AuthProbe() {
    const { session, isAuthenticated, login, register, logout } = useAuth();
    return (
        <div>
            <p>{isAuthenticated ? `Signed in as ${session?.username}` : 'Signed out'}</p>
            <button onClick={() => register('demo', 'password1')}>register</button>
            <button onClick={() => login('demo', 'password1')}>login</button>
            <button onClick={() => login('demo', 'wrongpass')}>bad login</button>
            <button onClick={logout}>logout</button>
        </div>
    );
}

function renderProbe() {
    render(
        <AuthProvider>
            <AuthProbe />
        </AuthProvider>,
    );
}

describe('AuthProvider / useAuth', () => {
    it('starts signed out with empty storage', () => {
        renderProbe();
        expect(screen.getByText('Signed out')).toBeTruthy();
    });

    it('updates state after register, logout and login', async () => {
        renderProbe();

        fireEvent.click(screen.getByText('register'));
        expect(await screen.findByText('Signed in as demo')).toBeTruthy();

        fireEvent.click(screen.getByText('logout'));
        expect(screen.getByText('Signed out')).toBeTruthy();
        expect(getSession()).toBeNull();

        fireEvent.click(screen.getByText('login'));
        expect(await screen.findByText('Signed in as demo')).toBeTruthy();
    });

    it('stays signed out after a failed login', async () => {
        renderProbe();
        fireEvent.click(screen.getByText('register'));
        await screen.findByText('Signed in as demo');
        fireEvent.click(screen.getByText('logout'));

        fireEvent.click(screen.getByText('bad login'));
        // Let the async login settle, then confirm nothing changed.
        await vi.waitFor(() => expect(getSession()).toBeNull());
        expect(screen.getByText('Signed out')).toBeTruthy();
    });

    it('throws a helpful error when used outside <AuthProvider>', () => {
        const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
        expect(() => render(<AuthProbe />)).toThrow('useAuth must be inside <AuthProvider>');
        spy.mockRestore();
    });
});
