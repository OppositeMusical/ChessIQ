/**
 * Login page. TEMPORARY version.
 *
 * For now it only has a "demo login" button, so the route guard can be tested by hand.
 * It will be replaced by the real username/password form with validation messages
 * (US-35 / US-38).
 */
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";


export function Login(){
    const {login, register} = useAuth();
    // navigate('/some/path') changes the page from code (e.g. after a successful login).
    const navigate = useNavigate();
    const location = useLocation();
    // If ProtectedRoute sent the user here, it saved the page they wanted in
    // location.state.from (see ProtectedRoute.tsx). Send them back there after login.
    // If they opened /login directly there's no state, so fall back to the dashboard.
    // `?.` stops (giving undefined) instead of crashing when a value is null/undefined,
    // and `??` then supplies the fallback.
    // FIXME: this should be '/dashboard'. Without the leading slash React Router
    // treats it as relative to the current page and goes to /login/dashboard.
    const from = (location.state as {from?: {pathname: string} } | null)?.from?.pathname ?? 'dashboard';

    async function demoLogin() {
        // Try to log in to the demo account. If it doesn't exist yet in this
        // browser, create it (register also logs it in).
        let result = await login('demo', 'password1');
        if (!result.ok) {
            result = await register('demo', 'password1')
        }
        if(result.ok){
            // `replace` so pressing Back doesn't return to the login page.
            navigate(from, {replace: true})
        }

    }

    return (
        <main>
            <h1>Log in</h1>
            {/* type="button" so it never acts as a form submit button. */}
            <button type="button" onClick={demoLogin}>Temporary: demo login</button>
        </main>
    )
}
