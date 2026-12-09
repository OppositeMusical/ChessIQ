import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";


export function Login(){
    const {login, register} = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = (location.state as {from?: {pathname: string} } | null)?.from?.pathname ?? 'dashboard';

    async function demoLogin() {
        let result = await login('demo', 'password1');
        if (!result.ok) {
            result = await register('demo', 'password1')
        }
        if(result.ok){
            navigate(from, {replace: true})
        }
        
    }

    return (
        <main>
            <h1>Log in</h1>
            <button type="button" onClick={demoLogin}>Temporary: demo login</button>
        </main>
    )
}