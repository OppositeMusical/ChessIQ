import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { PlayerProfileCard } from '../src/components/players/PlayerProfileCard';
import type { LichessUserResponse, PlayerStatus } from '../src/types/player';

const player: LichessUserResponse = {
    id: 'playerone',
    username: 'PlayerOne',
};

const offlineStatus: PlayerStatus = {
    isOnline: false,
    isPlaying: false,
};

const now = Date.UTC(2026, 11, 12, 15);
const createdAt = new Date(2020, 0, 2, 12).getTime();
const seenAt = now - 26 * 60 * 60 * 1000;

afterEach(() => {
    vi.restoreAllMocks();
});

describe('PlayerProfileCard', () => {
    it('shows the player username and optional chess title in the main heading', () => {
        render(<PlayerProfileCard user={{ ...player, title: 'GM' }} status={offlineStatus} />);

        const heading = screen.getByRole('heading', { level: 1 });
        expect(heading.textContent).toContain('PlayerOne');
        expect(within(heading).getByText('GM')).toBeTruthy();
    });

    it('shows the country flag with descriptive alternative text', () => {
        render(<PlayerProfileCard
            user={{ ...player, profile: { flag: 'US' } }}
            status={offlineStatus}
        />);

        expect(screen.getByRole('img', { name: 'US flag' }).getAttribute('src')).toBe(
            'https://flagcdn.com/w40/us.png',
        );
    });

    it('shows a supplied biography under its own heading', () => {
        render(<PlayerProfileCard
            user={{ ...player, profile: { bio: 'I enjoy rapid and classical chess.' } }}
            status={offlineStatus}
        />);

        expect(screen.getByRole('heading', { level: 2, name: 'Bio' })).toBeTruthy();
        expect(screen.getByText('I enjoy rapid and classical chess.')).toBeTruthy();
    });

    it.each([
        { isOnline: true, isPlaying: true, label: 'Online In Game' },
        { isOnline: true, isPlaying: false, label: 'Online Not Playing' },
        { isOnline: false, isPlaying: true, label: 'Offline In Game' },
        { isOnline: false, isPlaying: false, label: 'Offline Not Playing' },
    ])('shows "$label" for the supplied status', ({ isOnline, isPlaying, label }) => {
        render(<PlayerProfileCard user={player} status={{ isOnline, isPlaying }} />);

        expect(screen.getByText(label)).toBeTruthy();
    });

    it('shows total games, rated games, wins, losses, and draws', () => {
        render(<PlayerProfileCard user={{
            ...player,
            count: { all: 100, rated: 80, win: 45, loss: 40, draw: 15 },
        }} status={offlineStatus} />);

        expect(screen.getByRole('heading', { level: 2, name: 'Games' })).toBeTruthy();
        expect(screen.getByText('All: 100 | Rated: 80 | Wins: 45 | Loss: 40 | Draw: 15')).toBeTruthy();
    });

    it('preserves zero values in the game counts', () => {
        render(<PlayerProfileCard user={{
            ...player,
            count: { all: 0, rated: 0, win: 0, loss: 0, draw: 0 },
        }} status={offlineStatus} />);

        expect(screen.getByText('All: 0 | Rated: 0 | Wins: 0 | Loss: 0 | Draw: 0')).toBeTruthy();
    });

    it('shows a formatted membership date and relative last-seen time', () => {
        vi.spyOn(Date, 'now').mockReturnValue(now);
        render(<PlayerProfileCard user={{ ...player, createdAt, seenAt }} status={offlineStatus} />);

        expect(screen.getByText(
            'Member Since: Jan 2, 2020 | Last Seen: 1 day, 2 hours ago',
        )).toBeTruthy();
    });

    it('shows the membership date without a last-seen label when that timestamp is absent', () => {
        render(<PlayerProfileCard user={{ ...player, createdAt }} status={offlineStatus} />);

        expect(screen.getByText('Member Since: Jan 2, 2020')).toBeTruthy();
        expect(screen.queryByText(/Last Seen:/)).toBeNull();
    });

    it('shows the last-seen time without a leading separator when the membership date is absent', () => {
        vi.spyOn(Date, 'now').mockReturnValue(now);
        render(<PlayerProfileCard user={{ ...player, seenAt }} status={offlineStatus} />);

        expect(screen.getByText('Last Seen: 1 day, 2 hours ago')).toBeTruthy();
        expect(screen.queryByText(/Member Since:/)).toBeNull();
    });

    it('renders a minimal player without optional profile details or timestamps', () => {
        render(<PlayerProfileCard user={player} status={offlineStatus} />);

        expect(screen.getByRole('heading', { level: 1, name: 'PlayerOne' })).toBeTruthy();
        expect(screen.getByText('Offline Not Playing')).toBeTruthy();
        expect(screen.queryByRole('img')).toBeNull();
        expect(screen.queryByRole('heading', { name: 'Bio' })).toBeNull();
        expect(screen.queryByText(/Member Since:|Last Seen:/)).toBeNull();
    });

    it('omits empty optional biography and flag values', () => {
        render(<PlayerProfileCard
            user={{ ...player, profile: { bio: '', flag: '' } }}
            status={offlineStatus}
        />);

        expect(screen.queryByRole('img')).toBeNull();
        expect(screen.queryByRole('heading', { name: 'Bio' })).toBeNull();
    });
});
