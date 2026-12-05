import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {
    const {register} = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e)=> {
        e.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Password do not match");
            return;
        }

        if (password.length < 8) {
            setError("Password must contain atleast 8 characters");
            return;
        }

        setLoading(true);

        try {
            await register(name, email, password);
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
                <h1>Create Account</h1>
                <p>Get started with AetherGPT</p>

                {error && <div className="auth-error">{error}</div>}

                <label>Full Name</label>
                <input 
                type="text"
                value={name}
                onChange={(e)=> setName(e.target.value)}
                placeholder="Enter your name"
                required/>

                <label>Email</label>
                <input type="email"
                value={email}
                onChange={(e)=> setEmail(e.target.value)}
                placeholder="Enter your email"
                required/>

                <label>Password</label>
                <div className="password-wrapper">
                <input type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e)=> setPassword(e.target.value)}
                placeholder="Enter your password"
                required/>

                <button type="button" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? "Hide" : "Show"}
                </button>

                </div>

                <label>Confirm Password</label>
                <div className="password-wrapper">
                <input type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e)=> setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                required/>

                
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                {showConfirmPassword ? "Hide" : "Show"}
                </button>

                </div>

                <button type="submit" disabled={loading}>
                    {loading ? "Creating Account..." : "Create Account"}
                </button>


                <p>Already have an account? <Link to="/login">Sign in</Link></p>
            </form>
        </div>
    )
}

export default Register;