/**
 * AppLayout: the shared frame (header and navigation) around every page.
 *
 * In App.tsx it's the parent route of all the others, so it renders once and stays
 * on screen while <Outlet /> swaps in the current page below it.
 *
 * Right-hand side: a "Log in" link when logged out, or the username and a
 * "Log out" button when logged in (US-36).
 */
import { Button, Container, Nav, Navbar } from "react-bootstrap";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";


export function AppLayout() {
    // session is null when logged out; otherwise it has the username to show.
    const {session, logout} = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        // Go home FIRST and wait for the navigation to finish, THEN log out.
        // If we logged out first while on a protected page like /dashboard,
        // ProtectedRoute would see "logged out" and redirect to /login instead.
        // `replace` swaps the current history entry, so Back doesn't return
        // to the protected page.

        await navigate('/', {replace: true});
        logout();
        
    }
    return (
        <>
            {/* Navbar renders a <nav>, so the aria-label goes here.
                expand="md"     full menu on md+ screens, collapsed toggle below that.
                data-bs-theme   dark colors for just this bar.
                collapseOnSelect closes the mobile menu after a link is clicked
                                (only works for links that have an eventKey). */}
            <Navbar expand="md" bg="dark" data-bs-theme="dark" collapseOnSelect aria-label="Main" className="mb-4">
                {/* Container centers the content and limits its width on large screens. */}
                <Container>
                    {/* `as={NavLink}` makes the Bootstrap component render React Router's
                        NavLink. We get Bootstrap's styling AND client-side navigation with
                        no full page reload. NavLink adds class="active" to the current
                        page's link, and Bootstrap already styles `.nav-link.active`. */}
                    <Navbar.Brand as={NavLink} to="/">ChessIQ ♟</Navbar.Brand>

                    {/* The ☰ button on small screens; aria-controls points at the menu it opens. */}
                    <Navbar.Toggle aria-controls="main-nav" />

                    <Navbar.Collapse id="main-nav">
                        {/* me-auto = margin-end: auto, which pushes the next <Nav> to the right. */}
                        <Nav className="me-auto">
                            <Nav.Link as={NavLink} to="/players" eventKey="/players">Players</Nav.Link>
                            <Nav.Link as={NavLink} to="/leaderboards" eventKey="/leaderboards">Leaderboards</Nav.Link>
                            <Nav.Link as={NavLink} to="/compare" eventKey="/compare">Compare</Nav.Link>
                            <Nav.Link as={NavLink} to="/dashboard" eventKey="/dashboard">Dashboard</Nav.Link>
                        </Nav>
                        {/* Right-hand side: account controls.
                            align-items-md-center lines the text and button up vertically on md+ screens. */}
                        <Nav className="align-items-md-center">
                            {session ? (
                                <>
                                    {/* Navbar.Text = plain text styled to match the navbar. */}
                                    <Navbar.Text className="me-md-3">
                                        Signed in as <strong>{session.username}</strong>
                                    </Navbar.Text>
                                    <Button type="button" variant="outline-light" size="sm" onClick={handleLogout}>
                                        Log out
                                    </Button>
                                
                                </>
                            ) :(
                                <>
                                <Nav.Link as={NavLink} to="/login" eventKey="/login">Log in</Nav.Link>
                                <Nav.Link as={NavLink} to="/register" eventKey="/register">Register</Nav.Link>
                                </>
                            )}
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>

            {/* The page for the current URL is rendered here. Container gives every page
                the same width and side padding, and `as="main"` makes it the page's
                single <main> landmark, so pages must NOT add their own <main>. */}
            <Container as="main">
                <Outlet />
            </Container>
        </>
    )
}