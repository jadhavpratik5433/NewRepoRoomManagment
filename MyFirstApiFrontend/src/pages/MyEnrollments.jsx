import { useEffect, useState } from "react";
import { getMyCourses } from "../services/enrollmentService";
import "../css/StudentCourses.css";

function MyEnrollments() {
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadEnrollments = async () => {
        setLoading(true);
        setError("");

        try {
            const result = await getMyCourses();

            const list = Array.isArray(result)
                ? result
                : result?.data ??
                  result?.Data ??
                  result?.result ??
                  result?.Result ??
                  [];

            setEnrollments(Array.isArray(list) ? list : []);
        } catch (err) {
            console.error("Get My Enrollments Error:", err);
            setError(err.message || "Unable to load enrollments.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadEnrollments();
    }, []);

    return (
        <section className="student-courses">
            <div className="student-courses-header">
                <div>
                    <h2>My Enrolled Courses</h2>
                    <p>Courses in which you have enrolled.</p>
                </div>

                <button
                    type="button"
                    onClick={loadEnrollments}
                    disabled={loading}
                >
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </div>

            {loading ? (
                <p>Loading your enrollments...</p>
            ) : error ? (
                <p className="student-courses-error">{error}</p>
            ) : enrollments.length === 0 ? (
                <p>You have not enrolled in any courses yet.</p>
            ) : (
                <div className="student-course-grid">
                    {enrollments.map((item) => {
                        const id =
                            item.enrollmentId ?? item.EnrollmentId;

                        const name =
                            item.courseName ?? item.CourseName;

                        const image =
                            item.imageUrl ?? item.ImageUrl;

                        const description =
                            item.description ?? item.Description;

                        const duration =
                            item.durationInMonths ??
                            item.DurationInMonths;

                        const fees =
                            item.fees ?? item.Fees;

                        const date =
                            item.enrollmentDate ?? item.EnrollmentDate;

                        const status =
                            item.status ?? item.Status;

                        return (
                            <article
                                className="student-course-card"
                                key={id}
                            >
                                {image ? (
                                    <img
                                        src={image}
                                        alt={name || "Course"}
                                        className="student-course-image"
                                        onError={(e) => {
                                            e.currentTarget.style.display = "none";
                                        }}
                                    />
                                ) : (
                                    <div className="student-course-placeholder">
                                        Course
                                    </div>
                                )}

                                <div className="student-course-details">
                                    <h3>{name || "Untitled Course"}</h3>

                                    <p>
                                        {description ||
                                            "No description available."}
                                    </p>

                                    <div className="student-course-meta">
                                        <span>
                                            Duration: {duration ?? "-"} months
                                        </span>

                                        <strong>₹{fees ?? 0}</strong>
                                    </div>

                                    <p>
                                        Enrollment Date:{" "}
                                        {date
                                            ? new Date(date).toLocaleDateString()
                                            : "-"}
                                    </p>

                                    <p>
                                        Status: <strong>{status || "-"}</strong>
                                    </p>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default MyEnrollments;