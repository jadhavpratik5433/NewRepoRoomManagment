import { useEffect, useState } from "react";
import { getAllCourses } from "../services/courseService";
import { enrollCourse } from "../services/enrollmentService";
import "../css/StudentCourses.css";

function StudentCourses() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [enrollingId, setEnrollingId] = useState(null);
    const [message, setMessage] = useState("");

    const loadCourses = async () => {
        setLoading(true);
        setError("");

        try {
            const result = await getAllCourses();

            const list = Array.isArray(result)
                ? result
                : result?.data ??
                  result?.Data ??
                  result?.result ??
                  result?.Result ??
                  [];

            setCourses(Array.isArray(list) ? list : []);
        } catch (err) {
            console.error("Get Courses Error:", err);
            setError(err.message || "Courses load zale nahit.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCourses();
    }, []);

    const handleEnroll = async (courseId) => {
        setMessage("");

        const token = localStorage.getItem("token");

        if (!token) {
            setMessage("Please login first to enroll in this course.");
            return;
        }

        try {
            setEnrollingId(courseId);

            const result = await enrollCourse(courseId);

            setMessage(
                result?.message ||
                result?.Message ||
                "You have successfully enrolled in this course!"
            );
        } catch (err) {
            console.error("Enrollment Error:", err);
            setMessage(err.message || "Course enrollment failed.");
        } finally {
            setEnrollingId(null);
        }
    };

    useEffect(() => {
        loadCourses();
    }, []);

    return (
        <section className="student-courses">
            <div className="student-courses-header">
                <div>
                    <h2>Available Courses</h2>
                    <p>Explore courses available for enrollment.</p>
                </div>

                <button
                    type="button"
                    onClick={loadCourses}
                    disabled={loading}
                >
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </div>

            {message && (
                <p className="student-courses-message">
                    {message}
                </p>
            )}

            {loading ? (
                <p>Loading courses...</p>
            ) : error ? (
                <p className="student-courses-error">{error}</p>
            ) : courses.length === 0 ? (
                <p>No courses available right now.</p>
            ) : (
                <div className="student-course-grid">
                    {courses.map((course) => {
                        const id =
                            course.courseId ?? course.CourseId;

                        const name =
                            course.courseName ?? course.CourseName;

                        const image =
                            course.imageUrl ?? course.ImageUrl;

                        const description =
                            course.description ?? course.Description;

                        const duration =
                            course.durationInMonths ??
                            course.DurationInMonths ??
                            course.duration ??
                            course.Duration;

                        const fees =
                            course.fees ?? course.Fees;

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

                                    <button
                                        type="button"
                                        className="enroll-course-btn"
                                        onClick={() => handleEnroll(id)}
                                        disabled={enrollingId !== null}
                                    >
                                        {enrollingId === id
                                            ? "Enrolling..."
                                            : "Enroll Now"}
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default StudentCourses;