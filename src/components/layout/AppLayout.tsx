/**
 * AppLayout: the shared frame (header and navigation) around every page.
 *
 * In App.tsx it's the parent route of all the others, so it renders once and stays
 * on screen while <Outlet /> swaps in the current page below it.
 *
 * TODO (US-36): show "Log out" and the username here when the user is logged in.
 */
import { Container, Nav, Navbar } from "react-bootstrap";
import { NavLink, Outlet } from "react-router-dom";

export function AppLayout() {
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
                        {/* Right-hand side: account links. Step 6 swaps this for username + Log out. */}
                        <Nav>
                            <Nav.Link as={NavLink} to="/login" eventKey="/login">Log in</Nav.Link>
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