import { describe, expect, it } from 'vitest';
import { readJSON, removeKey, writeJSON } from '../src/services/storageService';

describe('storageService', () => {
    it('round-trips values under the chessiq: prefix', () => {
        writeJSON('favorites', ['DrNykterstein']);
        expect(localStorage.getItem('chessiq:favorites')).toBe('["DrNykterstein"]');
        expect(readJSON<string[]>('favorites', [])).toEqual(['DrNykterstein']);
    });

    it('returns the fallback when the key is missing', () => {
        expect(readJSON('missing', 42)).toBe(42);
    });

    it('returns the fallback instead of throwing on invalid JSON', () => {
        localStorage.setItem('chessiq:broken', '{not json');
        expect(readJSON('broken', null)).toBeNull();
    });

    it('removes only the prefixed key', () => {
        localStorage.setItem('session', 'other app');
        writeJSON('session', { userId: '1' });
        removeKey('session');
        expect(localStorage.getItem('chessiq:session')).toBeNull();
        expect(localStorage.getItem('session')).toBe('other app');
    });
});
