/**
 * AuthProvider: holds the login state in React and shares it with the whole app.
 *
 * It sits near the top of the component tree (see main.tsx). Everything inside it
 * can call useAuth() to see who is logged in and to log in, register or log out.
 *
 * It keeps two things in step:
 *   1. localStorage (through authService), which survives refreshes.
 *   2. React state (`session`), which makes components re-render when the login changes.
 */
import { useMemo, useState, type ReactNode } from 'react';
import * as authService from '../services/authService';
import type { Session } from '../types/auth';
import { AuthContext, type AuthContextValue } from './AuthContext';

export function AuthProvider({children}: {children: ReactNode}){
    // The initializer runs during the very first render, so the session is already
    // known after a refresh and there's no brief "logged out" redirect (US-37).
    // (Passing a function `() => …` instead of a value means it only runs once,
    // not on every re-render.)
    const [session, setSession] = useState<Session | null>(() => authService.getSession());

    // useMemo builds the context value only when `session` changes. Without it,
    // every render would create a new object, and every component using useAuth()
    // would re-render even when nothing changed.
    const value = useMemo<AuthContextValue>(
        () => ({
            session,
            isAuthenticated: session !== null,
            // Each action calls the service (which updates localStorage), then
            // updates React state so the UI re-renders. The result is passed back
            // so the caller (e.g. the login form) can show an error or navigate.
            async login(username, password) {
                const result = await authService.login(username, password);
                if(result.ok){
                    setSession(result.session);
                }
                return result;
            },
            async register(username, password){
                const result = await authService.register(username, password);
                if(result.ok){
                    setSession(result.session);
                }
                return result;
            },

            logout() {
                authService.logout()
                setSession(null)
            },
        }),
        [session],
    )

    // React 19 syntax: <AuthContext value={…}> is the same as <AuthContext.Provider value={…}>.
    return <AuthContext value={value}>{children}</AuthContext>
}
