import { createContext } from 'react';
import type { AuthResult, Session} from '../types/auth';

export interface AuthContextValue {
    session: Session | null
    isAuthenticated: boolean
    login: (username: string, password: string) => Promise<AuthResult>
    register: (username: string, password: string) => Promise<AuthResult>
    logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null);