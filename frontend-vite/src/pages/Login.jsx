import { useState } from "react";
import { Link, Navigate, replace, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";


function Login() {
    const {login} = useAuth();
    const navigate = useNavigate();
    
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async(e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await login(email, password);
            navigate("/chat", {replace: true});
        }
        catch(error) {
            setError(error.message);
        }
        finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-container">
            <form className="auth-card" onSubmit={handleSubmit}>
                <h1>Welcome back !</h1>
                 <p>Sign in to continue to Aether GPT</p>

                 {error && <div className="auth-error">{error}</div>}

            <label>Email</label>
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
            />

            <label>Password</label>
            <div className="password-wrapper">
            <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? "Hide" : "Show"}
            </button>
            </div>

            <button type="submit" disabled={loading}>
                {loading ? "Signing in" : "Sign in"}
            </button>

            <p>Don't have an account ? <Link to="/register">Create Account</Link></p>
        </form>
        </div>
    )
}

export default Login;