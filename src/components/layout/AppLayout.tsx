/**
 * AppLayout: the shared frame (header and navigation) around every page.
 *
 * In App.tsx it's the parent route of all the others, so it renders once and stays
 * on screen while <Outlet /> swaps in the current page below it.
 *
 * TODO (US-36): show "Log out" and the username here when the user is logged in.
 */
import { NavLink, Outlet } from "react-router-dom";

export function AppLayout() {
    return (
        // <>…</> is a Fragment: it groups elements without adding an extra <div> to the page.
        <>
        <header>
            {/* aria-label gives screen-reader users a name for this navigation landmark. */}
            <nav aria-label="Main">
                {/* NavLink is a router <Link> that adds class="active" to the link for
                    the current page, so it can be styled. Unlike a normal <a href>, it
                    changes the page without a full browser reload.
                    {' '} inserts a space between links, because JSX drops line breaks. */}
                <NavLink to="/">ChessIQ</NavLink> <NavLink to="/players">Players</NavLink>{' '}
                <NavLink to="/leaderboards">Leaderboards</NavLink> <NavLink to="/compare">Compare</NavLink>{' '}
                <NavLink to="/dashboard">Dashboard</NavLink> <NavLink to="/login">Log in</NavLink>
            </nav>
        </header>
        {/* The page for the current URL is rendered here. */}
        <Outlet />
        </>
    )
}
