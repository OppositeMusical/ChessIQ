import type { AuthResult, CredentialErrors, Session, StoredUser } from "../types/auth";
import { readJSON, removeKey, writeJSON } from "./storageService";

const USERS_KEY = 'users';
const SESSION_KEY = 'session';
const USERNAME_PATTERN = /^[a-zA-Z0-9_-]{3,20}$/;
export const MIN_PASSWORD_LENGTH = 8;


export function validCredentials(username: string, password: string): CredentialErrors {
    const errors: CredentialErrors = {};
    const name = username.trim();

    if (!name) {
        errors.username = 'Username is required.';
    }
    else if (!USERNAME_PATTERN.test(name)){
        errors.username = 'Use 3-20 letters, numbers, underscores or hyphens.';
    }

    if(!password){
        errors.password = 'Password is required.';
    }
    else if (password.length < MIN_PASSWORD_LENGTH){
        errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
    }
    return errors;
}

// Demo only: hashing avoids storing plaintext, but this is NOT real security.
async function hashPassword(password: string): Promise<string> {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

function getUsers(): StoredUser[] {
    const users = readJSON<unknown>(USERS_KEY, []);
    return Array.isArray(users) ? (users as StoredUser[]) : [];
}

function findUser(username: string): StoredUser | undefined {
    const key = username.trim().toLowerCase();
    return getUsers().find((u) => u.username.toLowerCase() === key);
}

function startSession(user: StoredUser): Session {
    const session: Session = {
        userId: user.id,
        username: user.username,
        loggedInAt: new Date().toISOString(),
    }
    writeJSON(SESSION_KEY, session);
    return session;
}

export async function register(username: string, password: string): Promise<AuthResult> {
    const errors = validCredentials(username, password);
    if (errors.username || errors.password){
        return {ok: false, error: errors.username ?? errors.password ?? 'Invalid input.'};
    }
    if(findUser(username)) {
        return {ok: false, error: "That username is already taken."};
    }

    const user: StoredUser = {
        id: crypto.randomUUID(),
        username: username.trim(),
        passwordHash: await hashPassword(password),
        createdAt: new Date().toISOString()
    }
    writeJSON(USERS_KEY, [...getUsers(), user]);
    return {ok: true, session: startSession(user)};
}

export async function login(username: string, password: string): Promise<AuthResult> {
    const user = findUser(username);
    if(!user || user.passwordHash !== (await hashPassword(password))){
        return {ok: false, error: 'Incorrect username or password.'};
    }
    return {ok: true, session: startSession(user)};
}

export function logout(): void {
    removeKey(SESSION_KEY);
}

export function getSession(): Session | null {
    const s = readJSON<Partial<Session> | null>(SESSION_KEY, null);
    if(!s || typeof s.userId !== 'string' || typeof s.username !== 'string') {
        return null;
    }
    // Ignore sessions whose user no longer exists (e.g. storage edited by hand).
    return getUsers().some((u) => u.id === s.userId) ? (s as Session) : null;
}