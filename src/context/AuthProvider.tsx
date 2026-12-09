import { useMemo, useState, type ReactNode } from 'react';
import * as authService from '../services/authService';
import type { Session } from '../types/auth';
import { AuthContext, type AuthContextValue } from './AuthContext';

export function AuthProvider({children}: {children: ReactNode}){
    // The initializer runs during the very first render, so the session is already
    // known after a refresh and there's no brief "logged out" redirect (US-37).
    const [session, setSession] = useState<Session | null>(() => authService.getSession());

    const value = useMemo<AuthContextValue>(
        () => ({
            session,
            isAuthenticated: session !== null,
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
    
    return <AuthContext value={value}>{children}</AuthContext>
}