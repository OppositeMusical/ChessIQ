import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    fetchFullPlayerData,
    fetchPlayerProfile,
    fetchPlayerStatus,
    validateUsername,
} from '../src/services/playerService';
import type { LichessUserResponse, LichessUserStatusResponse } from '../src/types/player';

const user: LichessUserResponse = { id: 'hikaru', username: 'Hikaru', title: 'GM' };

function jsonResponse(body: unknown, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
}

describe('validateUsername', () => {
    it.each(['', '   ', '\t\n'])(
        'rejects an empty or whitespace-only username %j',
        (username) => {
            expect(validateUsername(username)).toBe('Please enter a Lichess username.');
        },
    );

    it.each(['a', 'a'.repeat(31)])('rejects a username outside the length limits', (username) => {
        expect(validateUsername(username)).toBe('Username must be between 2 and 30 characters.');
    });

    it.each(['ab', 'a'.repeat(30), 'Magnus_C-1', '  Hikaru  '])(
        'accepts valid usernames and trims surrounding whitespace: %j',
        (username) => {
            expect(validateUsername(username)).toBeNull();
        },
    );

    it('applies the length limit to the trimmed username', () => {
        expect(validateUsername(`  ${'a'.repeat(30)}  `)).toBeNull();
        expect(validateUsername(' a ')).toBe('Username must be between 2 and 30 characters.');
    });

    it.each(['has space', 'bad.name', 'bad/name', 'bad?name', 'chess♟'])(
        'rejects unsupported username characters in %j',
        (username) => {
            expect(validateUsername(username)).toBe(
                'Username can only contain letters, numbers, underscores, and hyphens.',
            );
        },
    );
});

describe('Lichess player requests', () => {
    const fetchMock = vi.fn<typeof fetch>();

    beforeEach(() => {
        fetchMock.mockReset();
        vi.stubGlobal('fetch', fetchMock);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    describe('fetchPlayerProfile', () => {
        it('requests profile details as JSON and returns the player data', async () => {
            fetchMock.mockResolvedValueOnce(jsonResponse(user));

            await expect(fetchPlayerProfile('  Hikaru  ')).resolves.toEqual(user);

            expect(fetchMock).toHaveBeenCalledTimes(1);
            expect(fetchMock).toHaveBeenCalledWith(
                'https://lichess.org/api/user/Hikaru?trophies=true&profile=true&rank=true&fideId=false',
                { headers: { Accept: 'application/json' } },
            );
        });

        it('encodes the trimmed username so it cannot alter the request path or query', async () => {
            fetchMock.mockResolvedValueOnce(jsonResponse(user));

            await fetchPlayerProfile('  user/name?#  ');

            expect(fetchMock).toHaveBeenCalledWith(
                'https://lichess.org/api/user/user%2Fname%3F%23?trophies=true&profile=true&rank=true&fideId=false',
                { headers: { Accept: 'application/json' } },
            );
        });

        it('reports when the requested player was not found', async () => {
            fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 }));

            await expect(fetchPlayerProfile('  missing-player  ')).rejects.toThrow(
                'Player "missing-player" was not found on Lichess',
            );
        });

        it.each([429, 500, 503])('reports an unsuccessful HTTP response (%s)', async (status) => {
            fetchMock.mockResolvedValueOnce(new Response(null, { status }));

            await expect(fetchPlayerProfile('Hikaru')).rejects.toThrow(
                `Failed to fetch player profile: ${status}`,
            );
        });

        it('propagates a network failure', async () => {
            const error = new TypeError('Failed to fetch');
            fetchMock.mockRejectedValueOnce(error);

            await expect(fetchPlayerProfile('Hikaru')).rejects.toBe(error);
        });

        it('rejects malformed JSON instead of returning invalid profile data', async () => {
            fetchMock.mockResolvedValueOnce(new Response('{invalid-json'));

            await expect(fetchPlayerProfile('Hikaru')).rejects.toThrow();
        });
    });

    describe('fetchPlayerStatus', () => {
        it('requests status details and maps the online player and current game', async () => {
            const status: LichessUserStatusResponse = {
                id: 'hikaru',
                name: 'Hikaru',
                online: true,
                playing: true,
                playingId: 'game123',
                signal: 4,
            };
            fetchMock.mockResolvedValueOnce(jsonResponse([status]));

            await expect(fetchPlayerStatus('  Hikaru  ')).resolves.toEqual({
                isOnline: true,
                isPlaying: true,
                playingId: 'game123',
                signal: 4,
            });
            expect(fetchMock).toHaveBeenCalledTimes(1);
            expect(fetchMock).toHaveBeenCalledWith(
                'https://lichess.org/api/users/status?ids=Hikaru&withSignal=true&withGameIds=true&withGameMetas=true',
                { headers: { Accept: 'application/json' } },
            );
        });

        it('encodes the username as a single query value', async () => {
            fetchMock.mockResolvedValueOnce(jsonResponse([]));

            await fetchPlayerStatus('  user&name=other  ');

            expect(fetchMock).toHaveBeenCalledWith(
                'https://lichess.org/api/users/status?ids=user%26name%3Dother&withSignal=true&withGameIds=true&withGameMetas=true',
                { headers: { Accept: 'application/json' } },
            );
        });

        it.each([
            { description: 'an empty status list', entries: [] },
            { description: 'omitted flags', entries: [{ id: 'hikaru', name: 'Hikaru' }] },
            {
                description: 'explicitly false flags',
                entries: [{ id: 'hikaru', name: 'Hikaru', online: false, playing: false }],
            },
        ])('defaults online/game flags to false for $description', async ({ entries }) => {
            fetchMock.mockResolvedValueOnce(jsonResponse(entries));

            await expect(fetchPlayerStatus('Hikaru')).resolves.toEqual({
                isOnline: false,
                isPlaying: false,
                playingId: undefined,
                signal: undefined,
            });
        });

        it('keeps an online player separate from a player currently in a game', async () => {
            fetchMock.mockResolvedValueOnce(jsonResponse([
                { id: 'hikaru', name: 'Hikaru', online: true, playing: false, signal: 0 },
            ]));

            await expect(fetchPlayerStatus('Hikaru')).resolves.toEqual({
                isOnline: true,
                isPlaying: false,
                playingId: undefined,
                signal: 0,
            });
        });

        it('propagates network failures', async () => {
            const error = new TypeError('Status request failed');
            fetchMock.mockRejectedValueOnce(error);

            await expect(fetchPlayerStatus('Hikaru')).rejects.toBe(error);
        });

        it('rejects malformed JSON from the status request', async () => {
            fetchMock.mockResolvedValueOnce(new Response('{invalid-json'));

            await expect(fetchPlayerStatus('Hikaru')).rejects.toThrow();
        });
    });

    describe('fetchFullPlayerData', () => {
        it('combines the fetched profile and player status', async () => {
            fetchMock
                .mockResolvedValueOnce(jsonResponse(user))
                .mockResolvedValueOnce(jsonResponse([
                    { id: 'hikaru', name: 'Hikaru', online: true, playing: false },
                ]));

            await expect(fetchFullPlayerData('Hikaru')).resolves.toEqual({
                user,
                status: {
                    isOnline: true,
                    isPlaying: false,
                    playingId: undefined,
                    signal: undefined,
                },
            });
            expect(fetchMock).toHaveBeenCalledTimes(2);
            expect(fetchMock.mock.calls[0]?.[0]).toContain('/api/user/Hikaru?');
            expect(fetchMock.mock.calls[1]?.[0]).toContain('/api/users/status?ids=Hikaru&');
        });

        it('does not request status when the profile lookup fails', async () => {
            fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 }));

            await expect(fetchFullPlayerData('missing')).rejects.toThrow(
                'Player "missing" was not found on Lichess',
            );
            expect(fetchMock).toHaveBeenCalledTimes(1);
        });

        it('rejects the combined lookup if the status request fails', async () => {
            const error = new TypeError('Status request failed');
            fetchMock
                .mockResolvedValueOnce(jsonResponse(user))
                .mockRejectedValueOnce(error);

            await expect(fetchFullPlayerData('Hikaru')).rejects.toBe(error);
            expect(fetchMock).toHaveBeenCalledTimes(2);
        });
    });
});
