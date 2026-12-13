import { describe, expect, it } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { PlayerSearchForm } from '../src/components/players/PlayerSearchForm';
import { addRecentSearch, getRecentSearches } from '../src/utils/recentSearches';

function CurrentRoute() {
    const { pathname } = useLocation();
    return <output aria-label="Current route">{pathname}</output>;
}

function renderSearch(initialValue = '') {
    render(
        <MemoryRouter initialEntries={['/players']}>
            <PlayerSearchForm initialValue={initialValue} />
            <button type="button">Outside search</button>
            <CurrentRoute />
        </MemoryRouter>,
    );
}

const usernameInput = () => screen.getByRole('textbox', {
    name: 'search lichess username',
}) as HTMLInputElement;
const currentRoute = () => screen.getByLabelText('Current route').textContent;

function focusInput() {
    act(() => usernameInput().focus());
}

describe('PlayerSearchForm', () => {
    it('starts with the provided username without searching automatically', () => {
        renderSearch('Hikaru');

        expect(usernameInput().value).toBe('Hikaru');
        expect(screen.queryByRole('alert')).toBeNull();
        expect(getRecentSearches()).toEqual([]);
        expect(currentRoute()).toBe('/players');
    });

    it('shows an accessible validation message when submitted empty', () => {
        renderSearch();

        fireEvent.click(screen.getByRole('button', { name: 'search' }));

        const alert = screen.getByRole('alert');
        expect(alert.textContent).toBe('Please enter a Lichess username.');
        expect(usernameInput().getAttribute('aria-describedby')).toBe(alert.id);
        expect(usernameInput().getAttribute('aria-invalid')).toBe('true');
        expect(getRecentSearches()).toEqual([]);
        expect(currentRoute()).toBe('/players');
    });

    it('clears validation feedback when the user edits the username', () => {
        renderSearch();
        fireEvent.click(screen.getByRole('button', { name: 'search' }));
        expect(screen.getByRole('alert')).toBeTruthy();

        fireEvent.change(usernameInput(), { target: { value: 'Hikaru' } });

        expect(screen.queryByRole('alert')).toBeNull();
        expect(usernameInput().getAttribute('aria-invalid')).toBe('false');
        expect(usernameInput().getAttribute('aria-describedby')).toBeNull();
        expect(currentRoute()).toBe('/players');
        expect(getRecentSearches()).toEqual([]);
    });

    it('does not open a dropdown when there is no saved history', () => {
        renderSearch();

        focusInput();

        expect(screen.queryByText('Recent searches')).toBeNull();
        expect(screen.queryByRole('button', { name: 'Clear searches' })).toBeNull();
    });

    it('shows saved searches on input focus and closes when focus leaves the search', () => {
        addRecentSearch('DrNykterstein');
        renderSearch();
        expect(screen.queryByRole('button', { name: 'DrNykterstein' })).toBeNull();

        focusInput();
        expect(screen.getByRole('button', { name: 'DrNykterstein' })).toBeTruthy();

        act(() => screen.getByRole('button', { name: 'Outside search' }).focus());
        expect(screen.queryByText('Recent searches')).toBeNull();
    });

    it('keeps the dropdown available when focus moves into its controls', () => {
        addRecentSearch('DrNykterstein');
        renderSearch();
        focusInput();

        act(() => screen.getByRole('button', { name: 'Clear searches' }).focus());

        expect(screen.getByRole('button', { name: 'DrNykterstein' })).toBeTruthy();
    });

    it('closes the dropdown with Escape', () => {
        addRecentSearch('DrNykterstein');
        renderSearch();
        focusInput();

        fireEvent.keyDown(usernameInput(), { key: 'Escape' });

        expect(screen.queryByText('Recent searches')).toBeNull();
        expect(getRecentSearches()).toEqual(['DrNykterstein']);
        expect(document.activeElement).toBe(usernameInput());
    });

    it('fills the input and opens the selected profile, moving it to the newest search', () => {
        addRecentSearch('DrNykterstein');
        addRecentSearch('Hikaru');
        renderSearch();
        focusInput();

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
        focusInput();

        fireEvent.click(screen.getByRole('button', {
            name: 'Remove Hikaru from recent searches',
        }));

        expect(screen.queryByRole('button', { name: 'Hikaru' })).toBeNull();
        expect(screen.getByRole('button', { name: 'DrNykterstein' })).toBeTruthy();
        expect(getRecentSearches()).toEqual(['DrNykterstein']);
        expect(usernameInput().value).toBe('');
        expect(currentRoute()).toBe('/players');
        expect(document.activeElement).toBe(usernameInput());
    });

    it('clears all saved searches and closes the empty dropdown', () => {
        addRecentSearch('DrNykterstein');
        addRecentSearch('Hikaru');
        renderSearch();
        focusInput();

        fireEvent.click(screen.getByRole('button', { name: 'Clear searches' }));

        expect(getRecentSearches()).toEqual([]);
        expect(screen.queryByText('Recent searches')).toBeNull();
        expect(currentRoute()).toBe('/players');
        act(() => screen.getByRole('button', { name: 'Outside search' }).focus());
        focusInput();
        expect(screen.queryByText('Recent searches')).toBeNull();
    });

    it('records valid submitted usernames after trimming whitespace', () => {
        renderSearch();
        fireEvent.change(usernameInput(), { target: { value: '  Hikaru  ' } });

        fireEvent.click(screen.getByRole('button', { name: 'search' }));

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

    it('loads recent searches saved after the form was mounted', () => {
        renderSearch();
        addRecentSearch('Hikaru');

        focusInput();

        expect(screen.getByRole('button', { name: 'Hikaru' })).toBeTruthy();
        const list = screen.getByRole('list', { name: 'Recent searches' });
        expect(list.closest('[id]')?.id).toBe(usernameInput().getAttribute('aria-controls'));
    });

    it('hides the dropdown when its last remaining search is removed', () => {
        addRecentSearch('Hikaru');
        renderSearch();
        focusInput();
        const removeButton = screen.getByRole('button', {
            name: 'Remove Hikaru from recent searches',
        });
        act(() => removeButton.focus());

        fireEvent.click(removeButton);

        expect(getRecentSearches()).toEqual([]);
        expect(screen.queryByText('Recent searches')).toBeNull();
        expect(document.activeElement).toBe(usernameInput());
        expect(currentRoute()).toBe('/players');
    });

    it('allows a saved player to be selected after a validation error', () => {
        addRecentSearch('Hikaru');
        renderSearch();
        focusInput();
        fireEvent.change(usernameInput(), { target: { value: 'invalid username!' } });
        fireEvent.submit(usernameInput().closest('form')!);
        expect(screen.getByRole('alert')).toBeTruthy();

        fireEvent.click(screen.getByRole('button', { name: 'Hikaru' }));

        expect(screen.queryByRole('alert')).toBeNull();
        expect(usernameInput().value).toBe('Hikaru');
        expect(currentRoute()).toBe('/players/Hikaru');
    });

    it('reuses a username without adding a case-insensitive history duplicate', () => {
        addRecentSearch('Hikaru');
        addRecentSearch('DrNykterstein');
        renderSearch();
        fireEvent.change(usernameInput(), { target: { value: '  HIKARU  ' } });

        fireEvent.submit(usernameInput().closest('form')!);

        expect(currentRoute()).toBe('/players/HIKARU');
        expect(getRecentSearches()).toEqual(['HIKARU', 'DrNykterstein']);
    });
});
