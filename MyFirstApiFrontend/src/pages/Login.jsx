
import { useState } from "react";
import "../css/style.css";

function Login({ onLogin, onRegister, onAdminLogin }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch(
                "https://localhost:7160/api/Auth/Login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                setError(
                    result.message || "Login failed. Please check your credentials."
                );
                return;
            }

            // Student login token
            const token = result.data?.token ?? result.token;

            if (!token) {
                setError("Login response madhye token milala nahi.");
                return;
            }

            localStorage.setItem("token", token);

            if (onLogin) {
                onLogin();
            }
        } catch (err) {
            setError(
                "Server connect hot nahi. API running aahe ka te check kar."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">

            {/* Admin Login Button */}
            <button
                type="button"
                className="admin-login-link"
                onClick={onAdminLogin}
            >
                Admin Login
            </button>

            <div className="login-card">
                <h2>Student Login</h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="student-email">Email</label>

                        <input
                            id="student-email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="username"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="student-password">Password</label>

                        <input
                            id="student-password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    {error && (
                        <p className="login-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p className="register-text">
                    Don't have an account?{" "}
                    <button
                        type="button"
                        className="register-link"
                        onClick={onRegister}
                    >
                        Register
                    </button>
                </p>
            </div>
        </div>
    );
}

export default Login;
