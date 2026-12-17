import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { PlayerProfile } from '../src/pages/PlayerProfile';
import { AuthProvider } from '../src/context/AuthProvider';
import { fetchFullPlayerData } from '../src/services/playerService';
import type { PlayerProfileData } from '../src/types/player';
import { mockLichess } from './lichessMock';
import { fetchRecentGames } from '../src/services/comparisonService';

// Keep real validation and children while replacing the boundary that fetches data.
//
// The profile also loads rating history, recent games and recent activity. Those
// used to reach the real Lichess, so whether a failed request's error alert
// appeared before a test's checks depended on the network, and some tests failed
// only some of the time. They now answer at once with no data.
vi.mock('../src/services/playerService', async (importOriginal) => {
    const actual = await importOriginal<typeof import('../src/services/playerService')>();
    return {
        ...actual,
        fetchFullPlayerData: vi.fn(),
        fetchRatingHistory: vi.fn(async () => []),
        fetchPlayerActivity: vi.fn(async () => []),
    };
});

vi.mock('../src/services/comparisonService', async (importOriginal) => {
    const actual = await importOriginal<typeof import('../src/services/comparisonService')>();
    return { ...actual, fetchRecentGames: vi.fn(async () => []) };
});

const fetchPlayerData = vi.mocked(fetchFullPlayerData);

function profileData(username = 'DrNykterstein'): PlayerProfileData {
    return {
        user: {
            id: username.toLowerCase(),
            username,
            profile: { bio: 'I enjoy quick chess games.' },
            count: { all: 120, rated: 100, win: 70, loss: 40, draw: 10 },
            perfs: {
                blitz: { games: 42, rating: 2400, rd: 40, prog: 19, rank: 50 },
                storm: { runs: 6, score: 35 },
            },
        },
        status: { isOnline: true, isPlaying: true },
    };
}

function pendingProfile() {
    let resolve!: (value: PlayerProfileData) => void;
    const promise = new Promise<PlayerProfileData>((fulfill) => {
        resolve = fulfill;
    });
    return { promise, resolve };
}

function renderProfile(path = '/players/DrNykterstein') {
    render(
        <MemoryRouter initialEntries={[path]}>
            {/* The profile's FavoriteButton (Epic 9) reads login state, so it needs AuthProvider. */}
            <AuthProvider>
                <Link to="/players/Hikaru">Open Hikaru profile</Link>
                <Routes>
                    <Route path="/players" element={<PlayerProfile />} />
                    <Route path="/players/:username" element={<PlayerProfile />} />
                    {/* Stand-in for the Epic 6 openings page, so tests can see the profile's button lead there. */}
                    <Route path="/players/:username/openings" element={<h1>Openings page</h1>} />
                </Routes>
            </AuthProvider>
        </MemoryRouter>,
    );
}

beforeEach(() => {
    fetchPlayerData.mockReset();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    // Safety net: any request not mocked above gets a 404 instead of reaching the
    // real Lichess, so a missed request fails the same way on every run.
    mockLichess({});
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe('Player profile loading and data', () => {
    it('shows loading until the requested profile is available', async () => {
        const pending = pendingProfile();
        fetchPlayerData.mockReturnValueOnce(pending.promise);
        renderProfile();

        expect(screen.getByText('Loading profile for DrNykterstein...')).toBeTruthy();
        expect(screen.queryByRole('heading', { name: 'DrNykterstein' })).toBeNull();
        expect(fetchPlayerData).toHaveBeenCalledTimes(1);
        expect(fetchPlayerData).toHaveBeenCalledWith('DrNykterstein');

        await act(async () => {
            pending.resolve(profileData());
        });

        expect(screen.getByRole('heading', { level: 1, name: 'DrNykterstein' })).toBeTruthy();
        expect(screen.queryByText(/Loading profile/)).toBeNull();
        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('renders the real profile card, player status, and mode statistics', async () => {
        fetchPlayerData.mockResolvedValueOnce(profileData());
        renderProfile();

        expect(await screen.findByRole('heading', {
            level: 1,
            name: 'DrNykterstein',
        })).toBeTruthy();
        expect(screen.getByText('Online In Game')).toBeTruthy();
        expect(screen.getByText('I enjoy quick chess games.')).toBeTruthy();
        expect(screen.getByText(/All: 120 \| Rated: 100 \| Wins: 70 \| Loss: 40 \| Draw: 10/)).toBeTruthy();
        expect(screen.getByRole('heading', { name: 'BLITZ' })).toBeTruthy();
        expect(screen.getByText('Games: 42 | Rating: 2400')).toBeTruthy();
        expect(screen.getByRole('heading', { name: 'STORM' })).toBeTruthy();
        expect(screen.getByText('Runs: 6 | Score: 35')).toBeTruthy();
    });

    it('opens the player\'s openings page from the profile (Epic 6)', async () => {
        fetchPlayerData.mockResolvedValueOnce(profileData());
        renderProfile();
        await screen.findByRole('heading', { level: 1, name: 'DrNykterstein' });

        fireEvent.click(screen.getByRole('button', { name: 'Openings and playing style' }));

        expect(screen.getByRole('heading', { level: 1, name: 'Openings page' })).toBeTruthy();
        expect(screen.queryByRole('heading', { level: 1, name: 'DrNykterstein' })).toBeNull();
    });

    it('fetches the next username and shows loading during a route parameter change', async () => {
        const nextProfile = pendingProfile();
        fetchPlayerData
            .mockResolvedValueOnce(profileData())
            .mockReturnValueOnce(nextProfile.promise);
        renderProfile();
        await screen.findByRole('heading', { level: 1, name: 'DrNykterstein' });

        fireEvent.click(screen.getByRole('link', { name: 'Open Hikaru profile' }));

        expect(screen.getByText('Loading profile for Hikaru...')).toBeTruthy();
        expect(screen.queryByRole('heading', { name: 'DrNykterstein' })).toBeNull();
        expect(fetchPlayerData).toHaveBeenNthCalledWith(2, 'Hikaru');

        await act(async () => {
            nextProfile.resolve(profileData('Hikaru'));
        });

        expect(screen.getByRole('heading', { level: 1, name: 'Hikaru' })).toBeTruthy();
        expect(screen.queryByRole('heading', { name: 'DrNykterstein' })).toBeNull();
        expect(screen.queryByText(/Loading profile/)).toBeNull();
    });
});

describe('Player profile failures and recovery', () => {
    it('shows a missing-username message and search without making a request', async () => {
        renderProfile('/players');

        expect((await screen.findByRole('alert')).textContent).toBe('Username is missing.');
        expect(screen.getByRole('textbox', { name: 'search lichess username' })).toBeTruthy();
        expect(fetchPlayerData).not.toHaveBeenCalled();
        expect(screen.queryByText(/Loading profile/)).toBeNull();
    });

    it.each([
        ['a service error message', 'Player was not found on Lichess', 'Player was not found on Lichess'],
        ['a generic message when the error has no message', '', 'Something went wrong while loading this profile.'],
    ])('shows %s and offers another search', async (_description, errorMessage, displayedMessage) => {
        fetchPlayerData.mockRejectedValueOnce(new Error(errorMessage));
        renderProfile();

        expect((await screen.findByRole('alert')).textContent).toBe(displayedMessage);
        expect(screen.getByRole('textbox', { name: 'search lichess username' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'search' })).toBeTruthy();
        expect(screen.queryByRole('heading', { name: 'DrNykterstein' })).toBeNull();
        expect(screen.queryByText(/Loading profile/)).toBeNull();
    });

    it('shows a loading message while the recent games download (Epic 10, US-55)', async () => {
        let finish!: (games: []) => void;
        fetchPlayerData.mockResolvedValueOnce(profileData());
        vi.mocked(fetchRecentGames).mockReturnValueOnce(new Promise((resolve) => { finish = resolve; }));
        renderProfile();

        expect(await screen.findByText('Loading recent games...')).toBeTruthy();
        await act(async () => finish([]));
        expect(screen.queryByText('Loading recent games...')).toBeNull();
    });

    it('shows an error when the recent games fail to load', async () => {
        fetchPlayerData.mockResolvedValueOnce(profileData());
        vi.mocked(fetchRecentGames).mockRejectedValueOnce(new Error("Couldn't load DrNykterstein's games (HTTP 429)."));
        renderProfile();

        expect((await screen.findByRole('alert')).textContent).toBe("Couldn't load DrNykterstein's games (HTTP 429).");
        // The rest of the profile still shows.
        expect(screen.getByRole('heading', { level: 1, name: 'DrNykterstein' })).toBeTruthy();
    });

    it('lets the user search for another profile after a failed lookup', async () => {
        fetchPlayerData
            .mockRejectedValueOnce(new Error('Player was not found on Lichess'))
            .mockResolvedValueOnce(profileData('Hikaru'));
        renderProfile('/players/UnknownPlayer');
        await screen.findByRole('alert');
        const input = screen.getByRole('textbox', { name: 'search lichess username' });

        fireEvent.change(input, { target: { value: 'Hikaru' } });
        fireEvent.submit(input.closest('form')!);

        expect(await screen.findByRole('heading', { level: 1, name: 'Hikaru' })).toBeTruthy();
        expect(fetchPlayerData).toHaveBeenNthCalledWith(1, 'UnknownPlayer');
        expect(fetchPlayerData).toHaveBeenNthCalledWith(2, 'Hikaru');
        expect(screen.queryByRole('alert')).toBeNull();
        expect(screen.queryByRole('textbox', { name: 'search lichess username' })).toBeNull();
    });
});
