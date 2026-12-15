import { useState } from "react";
import Salary from "./Salary";
import StudentCourses from "./StudentCourses";
import MyEnrollments from "./MyEnrollments";
import "../css/StudentDashboard.css";

function Dashboard({ onLogout }) {
    const [activeSection, setActiveSection] = useState("dashboard");
    const [showSalary, setShowSalary] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem("token");

        if (onLogout) {
            onLogout();
        }
    };

    // Payment History page
    if (showSalary) {
        return (
            <div className="student-salary-page">
                <header className="student-topbar">
                    <h2>MyFirstApi - Student Portal</h2>

                    <div className="student-topbar-actions">
                        <button
                            type="button"
                            className="student-back-button"
                            onClick={() => setShowSalary(false)}
                        >
                            Back to Dashboard
                        </button>

                        <button
                            type="button"
                            className="student-logout-button"
                            onClick={handleLogout}
                        >
                            Logout
                        </button>
                    </div>
                </header>

                <Salary />
            </div>
        );
    }

    return (
        <div className="student-layout">

            {/* LEFT SIDEBAR */}
            <aside className="student-sidebar">
                <div className="student-brand">
                    <h2>Student Portal</h2>
                    <p>Learning Management System</p>
                </div>

                <nav className="student-navigation">

                    {/* DASHBOARD */}
                    <button
                        type="button"
                        className={
                            activeSection === "dashboard"
                                ? "student-nav-item active"
                                : "student-nav-item"
                        }
                        onClick={() => setActiveSection("dashboard")}
                    >
                        <span>⌂</span>
                        Dashboard
                    </button>

                    {/* COURSES */}
                    <button
                        type="button"
                        className={
                            activeSection === "courses"
                                ? "student-nav-item active"
                                : "student-nav-item"
                        }
                        onClick={() => setActiveSection("courses")}
                    >
                        <span>📚</span>
                        Courses
                    </button>

                    {/* MY ENROLLMENTS */}
                    <button
                        type="button"
                        className={
                            activeSection === "enrollments"
                                ? "student-nav-item active"
                                : "student-nav-item"
                        }
                        onClick={() => setActiveSection("enrollments")}
                    >
                        <span>📋</span>
                        My Enrollments
                    </button>

                    {/* PAYMENT HISTORY */}
                    <button
                        type="button"
                        className="student-nav-item"
                        onClick={() => setShowSalary(true)}
                    >
                        <span>💰</span>
                        Payment History
                    </button>

                </nav>

                {/* LOGOUT */}
                <button
                    type="button"
                    className="student-sidebar-logout"
                    onClick={handleLogout}
                >
                    ↪ Logout
                </button>
            </aside>

            {/* MAIN CONTENT */}
            <main className="student-main">

                {/* HEADER */}
                <header className="student-main-header">
                    <div>
                        <h1>
                            {activeSection === "dashboard" &&
                                "Student Dashboard"}

                            {activeSection === "courses" &&
                                "Available Courses"}

                            {activeSection === "enrollments" &&
                                "My Enrollments"}
                        </h1>

                        <p>
                            {activeSection === "dashboard" &&
                                "Welcome to your learning portal."}

                            {activeSection === "courses" &&
                                "Explore courses and start learning."}

                            {activeSection === "enrollments" &&
                                "View the courses you have enrolled in."}
                        </p>
                    </div>

                    <div className="student-profile">
                        <span className="student-avatar">S</span>
                        <span>Student</span>
                    </div>
                </header>

                {/* DASHBOARD HOME */}
                {activeSection === "dashboard" && (
                    <section className="student-content">

                        <div className="student-welcome-card">
                            <div>
                                <h2>Welcome to MyFirstApi!</h2>

                                <p>
                                    Browse available courses and manage
                                    your learning from one place.
                                </p>

                                <button
                                    type="button"
                                    className="student-primary-button"
                                    onClick={() =>
                                        setActiveSection("courses")
                                    }
                                >
                                    Explore Courses
                                </button>
                            </div>

                            <div className="student-welcome-icon">
                                📚
                            </div>
                        </div>

                        <div className="student-section-heading">
                            <div>
                                <h2>Start Learning</h2>
                                <p>
                                    Find a course that interests you.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="student-view-button"
                                onClick={() =>
                                    setActiveSection("courses")
                                }
                            >
                                View Courses →
                            </button>
                        </div>

                        <div className="student-info-card">
                            <div className="student-info-icon">
                                📖
                            </div>

                            <div>
                                <h3>Available Courses</h3>
                                <p>
                                    Open the Courses menu to see courses
                                    added by the administrator.
                                </p>
                            </div>
                        </div>

                    </section>
                )}

                {/* COURSES */}
                {activeSection === "courses" && (
                    <section className="student-content">

                        <div className="student-section-heading">
                            <div>
                                <h2>Course Catalog</h2>
                                <p>
                                    Courses published by the administrator.
                                </p>
                            </div>
                        </div>

                        <div className="student-courses-container">
                            <StudentCourses />
                        </div>

                    </section>
                )}

                {/* MY ENROLLMENTS */}
                {activeSection === "enrollments" && (
                    <section className="student-content">
                        <MyEnrollments />
                    </section>
                )}

            </main>
        </div>
    );
}

export default Dashboard;