import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom';
import { Players } from '../src/pages/Players';

function ProfileDestination() {
    const { username } = useParams();
    return <h1>Profile for {username}</h1>;
}

function renderPlayers() {
    render(
        <MemoryRouter initialEntries={['/players']}>
            <Routes>
                <Route path="/players" element={<Players />} />
                <Route path="/players/:username" element={<ProfileDestination />} />
            </Routes>
        </MemoryRouter>,
    );
}

describe('Players page', () => {
    it('introduces player search and provides an empty search form', () => {
        renderPlayers();

        expect(screen.getByRole('heading', { level: 1, name: 'Player Search' })).toBeTruthy();
        expect(screen.getByText(
            'Look up any public Lichess player to view ratings, records, and status.',
        )).toBeTruthy();
        const input = screen.getByRole('textbox', { name: 'search lichess username' });
        expect((input as HTMLInputElement).value).toBe('');
        expect(screen.getByRole('button', { name: 'search' })).toBeTruthy();
        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('opens the requested player profile from the embedded search form', () => {
        renderPlayers();
        fireEvent.change(screen.getByRole('textbox', { name: 'search lichess username' }), {
            target: { value: '  DrNykterstein  ' },
        });

        fireEvent.click(screen.getByRole('button', { name: 'search' }));

        expect(screen.getByRole('heading', {
            level: 1,
            name: 'Profile for DrNykterstein',
        })).toBeTruthy();
        expect(screen.queryByRole('heading', { name: 'Player Search' })).toBeNull();
    });

    it('keeps the search page available when the submitted username is invalid', () => {
        renderPlayers();
        fireEvent.change(screen.getByRole('textbox', { name: 'search lichess username' }), {
            target: { value: 'invalid username!' },
        });

        fireEvent.click(screen.getByRole('button', { name: 'search' }));

        expect(screen.getByRole('heading', { name: 'Player Search' })).toBeTruthy();
        expect(screen.getByRole('alert').textContent).toBe(
            'Username can only contain letters, numbers, underscores, and hyphens.',
        );
        expect(screen.queryByRole('heading', { name: /Profile for/ })).toBeNull();
    });
});
