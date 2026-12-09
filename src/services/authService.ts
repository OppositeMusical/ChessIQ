/**
 * authService: simulated (demo) authentication for ChessIQ.
 *
 * There is no backend, so "accounts" and the current login session live in the
 * browser's localStorage (through storageService, which adds a `chessiq:` prefix):
 *
 *   chessiq:users   → StoredUser[]  every account registered in this browser
 *   chessiq:session → Session       who is logged in right now (missing = logged out)
 *
 * This file is plain TypeScript with no React, so it can be unit-tested directly.
 * React components should not call it themselves: they use the useAuth() hook,
 * which wraps these functions and also updates React state (see AuthProvider.tsx).
 *
 * NOT real security: anyone can read or edit localStorage in DevTools. Never
 * use real passwords here.
 */
import type { AuthResult, CredentialErrors, Session, StoredUser } from "../types/auth";
import { readJSON, removeKey, writeJSON } from "./storageService";

// Storage keys (storageService turns these into `chessiq:users` / `chessiq:session`).
const USERS_KEY = 'users';
const SESSION_KEY = 'session';

// Usernames: 3–20 characters, only letters, digits, underscores and hyphens.
// ^ and $ anchor the pattern so the WHOLE string must match, not just part of it.
const USERNAME_PATTERN = /^[a-zA-Z0-9_-]{3,20}$/;

// Exported so forms and tests can use the same number instead of repeating "8".
export const MIN_PASSWORD_LENGTH = 8;


/**
 * Checks a username/password pair and returns an error message for each bad field.
 * An empty object `{}` means the input is valid.
 *
 * It returns errors per field (instead of true/false) so the login form can
 * show each message next to the input it belongs to (US-38).
 */
export function validCredentials(username: string, password: string): CredentialErrors {
    const errors: CredentialErrors = {};
    // Ignore leading/trailing spaces so "  demo " is treated as "demo".
    const name = username.trim();

    if (!name) {
        errors.username = 'Username is required.';
    }
    else if (!USERNAME_PATTERN.test(name)){
        errors.username = 'Use 3-20 letters, numbers, underscores or hyphens.';
    }

    // The password is NOT trimmed: spaces are valid password characters.
    if(!password){
        errors.password = 'Password is required.';
    }
    else if (password.length < MIN_PASSWORD_LENGTH){
        errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
    }
    return errors;
}

/**
 * Turns a password into a SHA-256 hash: a fixed-length hex string such as "0b14d5…".
 * The same password always gives the same hash, so at login we hash what the user
 * typed and compare it with the stored hash. The plaintext is never saved.
 *
 * Demo only: hashing avoids storing plaintext, but this is NOT real security.
 * (Real systems use a slow, salted algorithm such as bcrypt on a server.)
 */
async function hashPassword(password: string): Promise<string> {
    // crypto.subtle is the browser's built-in Web Crypto API. It works on bytes,
    // so TextEncoder turns the string into UTF-8 bytes first. It's async (returns a Promise).
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
    // The digest is 32 raw bytes. Turn each byte into two hex characters
    // (e.g. 11 → "0b") and join them into one 64-character string.
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Returns every registered account. If the stored value is missing or isn't an
 * array (e.g. someone edited localStorage), returns [] instead of crashing.
 */
function getUsers(): StoredUser[] {
    const users = readJSON<unknown>(USERS_KEY, []);
    return Array.isArray(users) ? (users as StoredUser[]) : [];
}

/**
 * Finds an account by username, ignoring case: "Demo", "DEMO" and "demo" are
 * the same user. Returns undefined if no account matches.
 */
function findUser(username: string): StoredUser | undefined {
    const key = username.trim().toLowerCase();
    return getUsers().find((u) => u.username.toLowerCase() === key);
}

/**
 * Logs a user in by saving a Session to localStorage. Because it's stored there
 * (not just in memory), the login survives a page refresh (US-37).
 * Returns the session so callers can also put it in React state.
 */
function startSession(user: StoredUser): Session {
    const session: Session = {
        userId: user.id,  // Other features (favorites, dashboard) save data under this id.
        username: user.username,
        loggedInAt: new Date().toISOString(),  // e.g. "2026-12-09T18:13:26.000Z"
    }
    writeJSON(SESSION_KEY, session);
    return session;
}

/**
 * Creates a new account and logs it in straight away (US-34).
 *
 * Returns { ok: true, session } on success, or { ok: false, error } with a
 * message the UI can show. It returns a result instead of throwing, so callers
 * just check `result.ok` without try/catch.
 */
export async function register(username: string, password: string): Promise<AuthResult> {
    // 1. Validate again here, even though the form also validates, so the service
    //    can never save bad data whoever calls it.
    const errors = validCredentials(username, password);
    if (errors.username || errors.password){
        // Report the username problem first; `??` takes the first value that isn't null/undefined.
        return {ok: false, error: errors.username ?? errors.password ?? 'Invalid input.'};
    }
    // 2. Usernames must be unique (case-insensitive, see findUser).
    if(findUser(username)) {
        return {ok: false, error: "That username is already taken."};
    }

    // 3. Build the new account. Only the password HASH is stored.
    const user: StoredUser = {
        id: crypto.randomUUID(),  // Random unique id, e.g. "3b241101-e2bb-4255-8caf-4136c566a962".
        username: username.trim(),
        passwordHash: await hashPassword(password),
        createdAt: new Date().toISOString()
    }
    // 4. Save it. `[...getUsers(), user]` makes a new array: all existing users plus this one.
    writeJSON(USERS_KEY, [...getUsers(), user]);
    // 5. Log the new user in.
    return {ok: true, session: startSession(user)};
}

/**
 * Logs in an existing account (US-35).
 * Hashes the typed password and compares it with the stored hash.
 */
export async function login(username: string, password: string): Promise<AuthResult> {
    const user = findUser(username);
    // The same message for "no such user" and "wrong password" is deliberate:
    // separate messages would tell an attacker which usernames exist.
    if(!user || user.passwordHash !== (await hashPassword(password))){
        return {ok: false, error: 'Incorrect username or password.'};
    }
    return {ok: true, session: startSession(user)};
}

/**
 * Logs out (US-36) by deleting the session. The account itself is kept,
 * so the user can log in again later.
 */
export function logout(): void {
    removeKey(SESSION_KEY);
}

/**
 * Returns the currently logged-in session, or null if nobody is logged in.
 *
 * AuthProvider calls this once when the app loads, which is how a login
 * survives a page refresh (US-37). Because localStorage can be edited by hand,
 * it checks the stored data instead of trusting it.
 */
export function getSession(): Session | null {
    // Partial<Session> = "a Session where any field might be missing": we don't
    // know yet whether the stored data is complete.
    const s = readJSON<Partial<Session> | null>(SESSION_KEY, null);
    // Reject missing, corrupted or incomplete sessions.
    if(!s || typeof s.userId !== 'string' || typeof s.username !== 'string') {
        return null;
    }
    // Ignore sessions whose user no longer exists (e.g. storage edited by hand).
    return getUsers().some((u) => u.id === s.userId) ? (s as Session) : null;
}
