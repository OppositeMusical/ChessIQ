/**
 * AuthContext: the React Context that makes login state available to any component.
 *
 * A Context lets deeply nested components read shared data without passing props
 * through every level. AuthProvider (AuthProvider.tsx) puts the value in, and
 * components read it with the useAuth() hook (hooks/useAuth.ts).
 *
 * This lives in its own .ts file, separate from the AuthProvider component,
 * because the lint rule `react/only-export-components` warns when a .tsx file
 * exports both a component and something else (it breaks hot reloading).
 */
import { createContext } from 'react';
import type { AuthResult, Session} from '../types/auth';

/** Everything useAuth() gives a component. */
export interface AuthContextValue {
    session: Session | null       // The logged-in user's session, or null when logged out.
    isAuthenticated: boolean      // Shorthand for `session !== null`.
    login: (username: string, password: string) => Promise<AuthResult>
    register: (username: string, password: string) => Promise<AuthResult>
    logout: () => void
}

// The default is null, which means "no AuthProvider above this component".
// useAuth() checks for that and throws a clear error.
export const AuthContext = createContext<AuthContextValue | null>(null);
