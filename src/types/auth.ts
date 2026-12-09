/**
 * TypeScript types for simulated authentication.
 * These describe the shape of the data only; nothing in this file runs at runtime.
 */

/** One registered demo account, as saved in localStorage under `chessiq:users`. */
export interface StoredUser {
    id: string            // Random UUID; never changes, even if we later allow renaming.
    username: string      // As the user typed it (trimmed); compared case-insensitively.
    passwordHash: string  // SHA-256 hash of the password; the plaintext is never stored.
    createdAt: string     // ISO date string, e.g. "2026-12-09T18:13:26.000Z".
}

/** Who is logged in right now, saved under `chessiq:session`. */
export interface Session {
    userId: string        // Matches StoredUser.id; use it to store per-user data such as favorites.
    username: string      // Copied here so the UI can show it without looking up the user.
    loggedInAt: string    // ISO date string.
}

/**
 * Validation errors per form field. A missing field means "no error", so an
 * empty object `{}` means the input is valid. The `?` makes each field optional.
 */
export interface CredentialErrors {
    username?: string
    password?: string
}

/**
 * The result of login/register. This is a "discriminated union": the `ok` field
 * says which shape you have. After `if (result.ok)`, TypeScript knows
 * `result.session` exists; in the else branch it knows `result.error` exists.
 */
export type AuthResult =
 | {ok: true; session: Session}
 | {ok: false; error: string}
