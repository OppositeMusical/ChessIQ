export interface StoredUser {
    id: string
    username: string
    passwordHash: string
    createdAt: string
}

export interface Session {
    userId: string
    username: string
    loggedInAt: string
}

export interface CredentialErrors {
    username?: string
    password?: string
}

export type AuthResult = 
 | {ok: true; session: Session}
 | {ok: false; error: string}