import { describe, expect, it } from 'vitest';
import {
    getSession,
    login,
    logout,
    MIN_PASSWORD_LENGTH,
    register,
    validCredentials,
} from '../src/services/authService';

describe('validCredentials (US-38)', () => {
    it('rejects empty credentials', () => {
        expect(validCredentials('', '')).toEqual({
            username: 'Username is required.',
            password: 'Password is required.',
        });
    });

    it('treats a whitespace-only username as empty', () => {
        expect(validCredentials('   ', 'password1').username).toBe('Username is required.');
    });

    it.each(['ab', 'a'.repeat(21), 'has space', 'bad!chars'])(
        'rejects invalid username %j',
        (username) => {
            expect(validCredentials(username, 'password1').username).toMatch(/3-20 letters/);
        },
    );

    it('rejects passwords shorter than the minimum', () => {
        const short = 'x'.repeat(MIN_PASSWORD_LENGTH - 1);
        expect(validCredentials('demo', short).password).toMatch(/at least 8 characters/);
    });

    it('returns no errors for valid input', () => {
        expect(validCredentials('Magnus_C-1', 'x'.repeat(MIN_PASSWORD_LENGTH))).toEqual({});
    });
});

describe('register (US-34)', () => {
    it('creates a user and starts a session', async () => {
        const result = await register('  demo  ', 'password1');
        expect(result.ok).toBe(true);
        expect(getSession()?.username).toBe('demo'); // trimmed
    });

    it('returns the first validation error instead of registering', async () => {
        const result = await register('', 'password1');
        expect(result).toEqual({ ok: false, error: 'Username is required.' });
        expect(getSession()).toBeNull();
    });

    it('rejects a username that is already taken, ignoring case', async () => {
        await register('demo', 'password1');
        const result = await register('DEMO', 'password2');
        expect(result).toEqual({ ok: false, error: 'That username is already taken.' });
    });

    it('never stores the plaintext password', async () => {
        await register('demo', 'superSecret123');
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i)!;
            expect(localStorage.getItem(key)).not.toContain('superSecret123');
        }
    });

    it('gives each user a unique id', async () => {
        const a = await register('alice', 'password1');
        const b = await register('bobby', 'password1');
        expect(a.ok && b.ok).toBe(true);
        if (a.ok && b.ok) expect(a.session.userId).not.toBe(b.session.userId);
    });
});

describe('login (US-35)', () => {
    it('logs in a registered user and persists the session', async () => {
        await register('demo', 'password1');
        logout();
        const result = await login('DEMO', 'password1');
        expect(result.ok).toBe(true);
        expect(getSession()?.username).toBe('demo');
    });

    it('stores loggedInAt as an ISO date string', async () => {
        await register('demo', 'password1');
        const loggedInAt = getSession()?.loggedInAt;
        expect(typeof loggedInAt).toBe('string');
        expect(Number.isNaN(Date.parse(loggedInAt as string))).toBe(false);
    });

    it('rejects a wrong password', async () => {
        await register('demo', 'password1');
        logout();
        const result = await login('demo', 'wrongpass');
        expect(result).toEqual({ ok: false, error: 'Incorrect username or password.' });
        expect(getSession()).toBeNull();
    });

    it('uses the same message for an unknown user (no username leaks)', async () => {
        const result = await login('nobody', 'password1');
        expect(result).toEqual({ ok: false, error: 'Incorrect username or password.' });
    });
});

describe('logout (US-36)', () => {
    it('clears the session', async () => {
        await register('demo', 'password1');
        logout();
        expect(getSession()).toBeNull();
        expect(localStorage.getItem('chessiq:session')).toBeNull();
    });

    it('keeps the registered account so the user can log in again', async () => {
        await register('demo', 'password1');
        logout();
        expect((await login('demo', 'password1')).ok).toBe(true);
    });
});

describe('getSession (US-37)', () => {
    it('returns null when nobody is logged in', () => {
        expect(getSession()).toBeNull();
    });

    it('returns null for corrupted session JSON', () => {
        localStorage.setItem('chessiq:session', '{bad json');
        expect(getSession()).toBeNull();
    });

    it('returns null for a session with missing fields', () => {
        localStorage.setItem('chessiq:session', JSON.stringify({ username: 'demo' }));
        expect(getSession()).toBeNull();
    });

    it('returns null when the session belongs to a user that no longer exists', async () => {
        await register('demo', 'password1');
        localStorage.removeItem('chessiq:users');
        expect(getSession()).toBeNull();
    });

    it('survives a corrupted users list', async () => {
        localStorage.setItem('chessiq:users', '"not an array"');
        const result = await register('demo', 'password1');
        expect(result.ok).toBe(true);
    });
});
