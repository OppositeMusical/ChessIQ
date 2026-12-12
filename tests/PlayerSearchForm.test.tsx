import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { PlayerSearchForm } from '../src/components/players/PlayerSearchForm';
import { addRecentSearch, getRecentSearches } from '../src/utils/recentSearches';

function CurrentRoute() {
    const { pathname } = useLocation();
    return <output aria-label="Current route">{pathname}</output>;
}

function renderSearch() {
    render(
        <MemoryRouter initialEntries={['/players']}>
            <PlayerSearchForm />
            <button type="button">Outside search</button>
            <CurrentRoute />
        </MemoryRouter>,
    );
}

const usernameInput = () => screen.getByRole('textbox', {
    name: 'search lichess username',
}) as HTMLInputElement;
const currentRoute = () => screen.getByLabelText('Current route').textContent;

describe('Player search recent searches', () => {
    it('does not open a dropdown when there is no saved history', () => {
        renderSearch();

        fireEvent.focus(usernameInput());

        expect(screen.queryByText('Recent searches')).toBeNull();
        expect(screen.queryByRole('button', { name: 'Clear searches' })).toBeNull();
    });

    it('shows saved searches on input focus and closes when focus leaves the search', () => {
        addRecentSearch('DrNykterstein');
        renderSearch();
        expect(screen.queryByRole('button', { name: 'DrNykterstein' })).toBeNull();

        fireEvent.focus(usernameInput());
        expect(screen.getByRole('button', { name: 'DrNykterstein' })).toBeTruthy();

        fireEvent.blur(usernameInput(), {
            relatedTarget: screen.getByRole('button', { name: 'Outside search' }),
        });
        expect(screen.queryByText('Recent searches')).toBeNull();
    });

    it('keeps the dropdown available when focus moves into its controls', () => {
        addRecentSearch('DrNykterstein');
        renderSearch();
        fireEvent.focus(usernameInput());

        fireEvent.blur(usernameInput(), {
            relatedTarget: screen.getByRole('button', { name: 'Clear searches' }),
        });

        expect(screen.getByRole('button', { name: 'DrNykterstein' })).toBeTruthy();
    });

    it('closes the dropdown with Escape', () => {
        addRecentSearch('DrNykterstein');
        renderSearch();
        fireEvent.focus(usernameInput());

        fireEvent.keyDown(usernameInput(), { key: 'Escape' });

        expect(screen.queryByText('Recent searches')).toBeNull();
        expect(getRecentSearches()).toEqual(['DrNykterstein']);
    });

    it('fills the input and opens the selected profile, moving it to the newest search', () => {
        addRecentSearch('DrNykterstein');
        addRecentSearch('Hikaru');
        renderSearch();
        fireEvent.focus(usernameInput());

        fireEvent.click(screen.getByRole('button', { name: 'DrNykterstein' }));

        expect(usernameInput().value).toBe('DrNykterstein');
        expect(currentRoute()).toBe('/players/DrNykterstein');
        expect(getRecentSearches()).toEqual(['DrNykterstein', 'Hikaru']);
        expect(screen.queryByText('Recent searches')).toBeNull();
    });

    it('removes just the chosen search without selecting it or navigating', () => {
        addRecentSearch('DrNykterstein');
        addRecentSearch('Hikaru');
        renderSearch();
        fireEvent.focus(usernameInput());

        fireEvent.click(screen.getByRole('button', {
            name: 'Remove Hikaru from recent searches',
        }));

        expect(screen.queryByRole('button', { name: 'Hikaru' })).toBeNull();
        expect(screen.getByRole('button', { name: 'DrNykterstein' })).toBeTruthy();
        expect(getRecentSearches()).toEqual(['DrNykterstein']);
        expect(usernameInput().value).toBe('');
        expect(currentRoute()).toBe('/players');
    });

    it('clears all saved searches and closes the empty dropdown', () => {
        addRecentSearch('DrNykterstein');
        addRecentSearch('Hikaru');
        renderSearch();
        fireEvent.focus(usernameInput());

        fireEvent.click(screen.getByRole('button', { name: 'Clear searches' }));

        expect(getRecentSearches()).toEqual([]);
        expect(screen.queryByText('Recent searches')).toBeNull();
        expect(currentRoute()).toBe('/players');
        fireEvent.focus(usernameInput());
        expect(screen.queryByText('Recent searches')).toBeNull();
    });

    it('records valid submitted usernames after trimming whitespace', () => {
        renderSearch();
        fireEvent.change(usernameInput(), { target: { value: '  Hikaru  ' } });

        fireEvent.submit(usernameInput().closest('form')!);

        expect(getRecentSearches()).toEqual(['Hikaru']);
        expect(currentRoute()).toBe('/players/Hikaru');
    });

    it('does not save or navigate for an invalid username', () => {
        addRecentSearch('Hikaru');
        renderSearch();
        fireEvent.change(usernameInput(), { target: { value: 'bad username' } });

        fireEvent.submit(usernameInput().closest('form')!);

        expect(screen.getByRole('alert')).toBeTruthy();
        expect(usernameInput().getAttribute('aria-invalid')).toBe('true');
        expect(getRecentSearches()).toEqual(['Hikaru']);
        expect(currentRoute()).toBe('/players');
    });
});
