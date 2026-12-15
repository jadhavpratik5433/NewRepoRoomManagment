import { useState } from "react";
import "../css/AdminLogin.css";


function AdminLogin({ onClose, onLoginSuccess }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch(
                "https://localhost:7160/api/Admin/Login",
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

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Admin login failed.");
                return;
            }

            if (!data.token) {
                setError("Login successful, but Admin token was not returned.");
                return;
            }

            localStorage.setItem("adminToken", data.token);

            onLoginSuccess();
        } catch (err) {
            setError(
                "Unable to connect to Admin API. Please check whether the API is running."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-modal-overlay" onClick={onClose}>
            <div
                className="admin-login-modal"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    className="admin-close-button"
                    onClick={onClose}
                    aria-label="Close Admin Login"
                >
                    &times;
                </button>

                <h2>Admin Login</h2>
                <p className="admin-login-subtitle">
                    Sign in to manage courses
                </p>

                <form onSubmit={handleSubmit}>
                    <label htmlFor="admin-email">Email Address</label>
                    <input
                        id="admin-email"
                        type="email"
                        placeholder="Enter admin email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="username"
                        required
                    />

                    <label htmlFor="admin-password">Password</label>
                    <input
                        id="admin-password"
                        type="password"
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                    />

                    {error && (
                        <div className="admin-login-error" role="alert">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="admin-submit-button"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Login as Admin"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default AdminLogin;