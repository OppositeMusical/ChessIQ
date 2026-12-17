/**
 * AppLayout: the shared frame (header and navigation) around every page.
 *
 * In App.tsx it's the parent route of all the others, so it renders once and stays
 * on screen while <Outlet /> swaps in the current page below it.
 *
 * Right-hand side: "Log in" and "Register" links when logged out, or the username
 * and a "Log out" button when logged in (US-36).
 *
 * On medium screens and up every link is shown in the bar. On smaller screens they
 * move into a menu opened by the ☰ button.
 *
 * Epic 10:
 *  - US-60: a sun/moon button switches between the light and dark themes. It's in
 *    the bar on every screen size (not hidden in the ☰ menu), next to the account
 *    controls or the ☰ button.
 *  - US-53: moving to another page scrolls back to the top. Client-side navigation
 *    swaps the page without a reload, so the browser doesn't do this by itself:
 *    following a link at the bottom of a long page used to open the next page
 *    already scrolled down.
 */
import { useEffect, useState, type MouseEvent } from "react";
import {
    AppBar,
    Box,
    Button,
    Container,
    Divider,
    IconButton,
    Menu,
    MenuItem,
    Toolbar,
    Typography,
    useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import MenuIcon from "@mui/icons-material/Menu";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useColorMode } from "../../hooks/useColorMode";

// The main pages, in the order they appear in the navbar.
const NAV_LINKS = [
    { to: "/players", label: "Players" },
    { to: "/leaderboards", label: "Leaderboards" },
    { to: "/compare", label: "Compare" },
    { to: "/dashboard", label: "Dashboard" },
];

// NavLink adds class="active" to the link for the current page; this highlights it.
const activeLinkSx = { "&.active": { bgcolor: "rgba(255, 255, 255, 0.15)" } };

export function AppLayout() {
    // session is null when logged out; otherwise it has the username to show.
    const { session, logout } = useAuth();
    const navigate = useNavigate();
    const { mode, toggleColorMode } = useColorMode();

    // US-53: back to the top whenever the page (the path) changes. Only the path:
    // pages like Compare change the ?query as you use them, and that shouldn't jump.
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    // US-60: the label says what clicking WILL do, so screen-reader users know.
    const nextMode = mode === "dark" ? "light" : "dark";
    const themeToggle = (
        <IconButton color="inherit" onClick={toggleColorMode} aria-label={`Switch to ${nextMode} theme`}>
            {mode === "dark" ? <LightModeIcon /> : <DarkModeIcon />}
        </IconButton>
    );

    // True below the "md" breakpoint (900px). Where matchMedia doesn't exist
    // (e.g. in tests) this is false, so the full desktop bar is shown.
    const theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down("md"));

    // The ☰ button the mobile menu is anchored to, or null while the menu is closed.
    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
    const menuOpen = menuAnchor !== null;
    const openMenu = (event: MouseEvent<HTMLElement>) => setMenuAnchor(event.currentTarget);
    const closeMenu = () => setMenuAnchor(null);

    async function handleLogout() {
        closeMenu();
        // Go home FIRST and wait for the navigation to finish, THEN log out.
        // If we logged out first while on a protected page like /dashboard,
        // ProtectedRoute would see "logged out" and redirect to /login instead.
        // `replace` swaps the current history entry, so Back doesn't return
        // to the protected page.
        await navigate("/", { replace: true });
        logout();
    }

    // Logged-out account links, shared by the desktop bar and the mobile menu.
    const accountLinks = [
        { to: "/login", label: "Log in" },
        { to: "/register", label: "Register" },
    ];

    return (
        <>
            {/* AppBar renders a <header>; the <nav> inside it is the "Main" landmark.
                position="static" = it scrolls away with the page instead of floating. */}
            {/* displayPrint: "none" leaves the navbar out of printed pages. */}
            <AppBar position="static" sx={{ bgcolor: "grey.900", mb: 4, displayPrint: "none" }}>
                {/* Container centers the content and limits its width on large screens. */}
                <Container>
                    <Toolbar component="nav" aria-label="Main" disableGutters sx={{ gap: 1 }}>
                        {/* component={NavLink} makes the MUI component render React Router's
                            NavLink, so we get MUI's styling AND client-side navigation
                            with no full page reload. */}
                        <Typography
                            variant="h6"
                            component={NavLink}
                            to="/"
                            sx={{ color: "inherit", textDecoration: "none", mr: 2 }}
                        >
                            ChessIQ ♟
                        </Typography>

                        {isSmallScreen ? (
                            <>
                                {/* Pushes the ☰ button to the right edge. */}
                                <Box sx={{ flexGrow: 1 }} />
                                {themeToggle}
                                <IconButton
                                    color="inherit"
                                    aria-label="Open navigation menu"
                                    aria-controls={menuOpen ? "main-nav-menu" : undefined}
                                    aria-haspopup="true"
                                    aria-expanded={menuOpen}
                                    onClick={openMenu}
                                >
                                    <MenuIcon />
                                </IconButton>
                                <Menu
                                    id="main-nav-menu"
                                    anchorEl={menuAnchor}
                                    open={menuOpen}
                                    onClose={closeMenu}
                                >
                                    {NAV_LINKS.map(({ to, label }) => (
                                        // Clicking a link closes the menu as well as navigating.
                                        <MenuItem key={to} component={NavLink} to={to} onClick={closeMenu}>
                                            {label}
                                        </MenuItem>
                                    ))}
                                    <Divider />
                                    {session ? (
                                        [
                                            <MenuItem key="user" disabled>
                                                Signed in as&nbsp;<strong>{session.username}</strong>
                                            </MenuItem>,
                                            <MenuItem key="logout" onClick={handleLogout}>
                                                Log out
                                            </MenuItem>,
                                        ]
                                    ) : (
                                        // MUI's Menu needs its items as direct children, so
                                        // this is an array rather than a <> fragment.
                                        accountLinks.map(({ to, label }) => (
                                            <MenuItem key={to} component={NavLink} to={to} onClick={closeMenu}>
                                                {label}
                                            </MenuItem>
                                        ))
                                    )}
                                </Menu>
                            </>
                        ) : (
                            <>
                                {NAV_LINKS.map(({ to, label }) => (
                                    <Button key={to} component={NavLink} to={to} color="inherit" sx={activeLinkSx}>
                                        {label}
                                    </Button>
                                ))}

                                {/* flexGrow pushes the theme button and account controls to the right. */}
                                <Box sx={{ flexGrow: 1 }} />
                                {themeToggle}

                                {session ? (
                                    <>
                                        <Typography variant="body2" sx={{ mr: 1 }}>
                                            Signed in as <strong>{session.username}</strong>
                                        </Typography>
                                        <Button type="button" variant="outlined" color="inherit" size="small" onClick={handleLogout}>
                                            Log out
                                        </Button>
                                    </>
                                ) : (
                                    accountLinks.map(({ to, label }) => (
                                        <Button key={to} component={NavLink} to={to} color="inherit" sx={activeLinkSx}>
                                            {label}
                                        </Button>
                                    ))
                                )}
                            </>
                        )}
                    </Toolbar>
                </Container>
            </AppBar>

            {/* The page for the current URL is rendered here. Container gives every page
                the same width and side padding, and component="main" makes it the page's
                single <main> landmark, so pages must NOT add their own <main>. */}
            <Container component="main">
                <Outlet />
            </Container>
        </>
    );
}
