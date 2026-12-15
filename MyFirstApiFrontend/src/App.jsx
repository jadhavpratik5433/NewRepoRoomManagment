
import { useState } from "react";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(
        !!localStorage.getItem("token")
    );

    // Admin Dashboard should not open automatically on refresh
    const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

    const [showRegister, setShowRegister] = useState(false);
    const [showAdminLogin, setShowAdminLogin] = useState(false);

    // Student login
    const handleLogin = () => {
        setIsLoggedIn(true);
    };

    // Student logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        setIsLoggedIn(false);
    };

    // Admin login success
    const handleAdminLoginSuccess = () => {
        setShowAdminLogin(false);
        setIsAdminLoggedIn(true);
    };

    // Admin logout
    const handleAdminLogout = () => {
        localStorage.removeItem("adminToken");
        setIsAdminLoggedIn(false);
    };

    // 1. Admin Dashboard
    if (isAdminLoggedIn) {
        return (
            <AdminDashboard onLogout={handleAdminLogout} />
        );
    }

    // 2. Student Dashboard
    if (isLoggedIn) {
        return (
            <Dashboard onLogout={handleLogout} />
        );
    }

    // 3. Student Register
    if (showRegister) {
        return (
            <Register
                onBackToLogin={() => setShowRegister(false)}
            />
        );
    }

    // 4. Student Login + Admin Login popup
    return (
        <>
            <Login
                onLogin={handleLogin}
                onRegister={() => setShowRegister(true)}
                onAdminLogin={() => setShowAdminLogin(true)}
            />

            {showAdminLogin && (
                <AdminLogin
                    onClose={() => setShowAdminLogin(false)}
                    onLoginSuccess={handleAdminLoginSuccess}
                />
            )}
        </>
    );
}

export default App;
