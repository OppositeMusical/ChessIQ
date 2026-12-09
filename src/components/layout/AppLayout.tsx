import { NavLink, Outlet } from "react-router-dom";

export function AppLayout() {
    return (
        <>
        <header>
            <nav aria-label="Main">
                <NavLink to="/">ChessIQ</NavLink> <NavLink to="/players">Players</NavLink>{' '}
                <NavLink to="/leaderboards">Leaderboards</NavLink> <NavLink to="/compare">Compare</NavLink>{' '}
                <NavLink to="/dashboard">Dashboard</NavLink> <NavLink to="/login">Log in</NavLink>
            </nav>
        </header>
        <Outlet />
        </>
    )
}