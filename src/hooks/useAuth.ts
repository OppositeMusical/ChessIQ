/**
 * useAuth: the hook components use to work with login state.
 *
 * Example:
 *   const { isAuthenticated, session, logout } = useAuth();
 *   if (isAuthenticated) console.log(session?.username);
 */
import { useContext } from "react";
import { AuthContext, type AuthContextValue } from "../context/AuthContext";


export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    // ctx is null only when there's no <AuthProvider> above this component.
    // Throwing here gives a clear message instead of a confusing
    // "cannot read properties of null" error somewhere else. It also lets the
    // return type be AuthContextValue (never null), so callers don't need null checks.
    if(!ctx) {
        throw new Error('useAuth must be inside <AuthProvider>');
    }
    return ctx;
}
