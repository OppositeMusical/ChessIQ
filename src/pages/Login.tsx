/**
 * Login page. TEMPORARY version.
 *
 * For now it only has a "demo login" button, so the route guard can be tested by hand.
 * It will be replaced by the real username/password form with validation messages
 * (US-35 / US-38).
 */
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Button, Card} from "react-bootstrap";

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
    const from = (location.state as {from?: {pathname: string} } | null)?.from?.pathname ?? '/dashboard';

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
        // A centered card no wider than 420px; mx-auto = auto left/right margins.
        // No <main> here: AppLayout provides it.
        <Card className="mx-auto" style={{ maxWidth: 420 }}>
            <Card.Body>
                {/* Still an <h1> for screen readers, but sized like an h3. */}
                <h1 className="h3 mb-3">Log in</h1>
                {/* w-100 = full width. Bootstrap's Button defaults to variant="primary". */}
                <Button type="button" onClick={demoLogin} className="w-100">
                    Temporary: demo login
                </Button>
            </Card.Body>
        </Card>
    )
}
