/**
 * ProtectedRoute: a route guard for pages that need a logged-in user (US-39).
 *
 * In App.tsx it's used as a "layout route" with no path, wrapped around the pages it protects:
 *
 *   <Route element={<ProtectedRoute />}>
 *     <Route path="dashboard" element={...} />
 *   </Route>
 *
 * React Router renders ProtectedRoute first. If the user is logged in, <Outlet />
 * renders the matching child page; otherwise the user is redirected to /login.
 *
 * Note: this only hides pages in the UI. It isn't real security, because anyone
 * can create a session by editing localStorage.
 */
import {Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function ProtectedRoute(){
    const {isAuthenticated} = useAuth();
    // The page the user tried to open, e.g. { pathname: '/favorites', ... }.
    const location = useLocation();
    if(!isAuthenticated) {
        // Remember where they were going so Login can send them back.
        // `replace` swaps the current history entry instead of adding one, so pressing
        // Back after logging in doesn't return to the protected URL and redirect again.
        return <Navigate to="/login" replace state={{from: location}} />
    }
    // Logged in: render whichever child route matched (e.g. the Dashboard page).
    return <Outlet />
}
