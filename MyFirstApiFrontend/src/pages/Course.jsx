import React, { useEffect, useState } from "react";
import {
  getAllCourses,
  addCourse,
  updateCourse,
  deleteCourse,
} from "../services/courseService";

import "../css/Course.css";

const emptyCourse = {
  courseName: "",
  description: "",
  durationInMonths: 1,
  fees: 0,
  imageUrl: "",
};

function Course() {
  const [courses, setCourses] = useState([]);
  const [course, setCourse] = useState({ ...emptyCourse });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getAllCourses();

      const list = Array.isArray(result)
        ? result
        : result?.data ?? result?.Data ?? result?.result ?? result?.Result ?? [];

      setCourses(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message || "Courses load झाले नाहीत.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setCourse((previous) => ({
      ...previous,
      [name]:
        name === "durationInMonths"
          ? Number(value)
          : name === "fees"
            ? Number(value)
            : value,
    }));
  };

  const openAddForm = () => {
    setCourse({ ...emptyCourse });
    setEditingId(null);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setCourse({
      courseName: item.courseName ?? item.CourseName ?? "",
      description: item.description ?? item.Description ?? "",
      durationInMonths:
        item.durationInMonths ?? item.DurationInMonths ?? 1,
      fees: item.fees ?? item.Fees ?? 0,
      imageUrl: item.imageUrl ?? item.ImageUrl ?? "",
    });

    setEditingId(item.courseId ?? item.CourseId);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!localStorage.getItem("adminToken")) {
      setError("Admin login token सापडला नाही. कृपया पुन्हा Admin Login करा.");
      return;
    }

    try {
      if (editingId !== null) {
        await updateCourse(editingId, course);
        setMessage("Course successfully updated.");
      } else {
        await addCourse(course);
        setMessage("Course successfully added.");
      }

      setShowForm(false);
      setCourse({ ...emptyCourse });
      setEditingId(null);

      await loadCourses();
    } catch (err) {
      setError(err.message || "Course save करता आला नाही.");
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "हा Course deactivate करायचा आहे का?"
    );

    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      await deleteCourse(id);
      setMessage("Course successfully deactivated.");
      await loadCourses();
    } catch (err) {
      setError(err.message || "Course delete करता आला नाही.");
    }
  };

  return (
    <div className="course-page">
      <div className="course-header">
        <h2>Course Management</h2>

        <button className="course-add-btn" onClick={openAddForm}>
          + Add Course
        </button>
      </div>

      {message && <div className="course-success">{message}</div>}
      {error && <div className="course-error">{error}</div>}

      {showForm && (
        <form className="course-form" onSubmit={handleSubmit}>
          <h3>{editingId !== null ? "Edit Course" : "Add New Course"}</h3>

          <label>Course Name *</label>
          <input
            type="text"
            name="courseName"
            value={course.courseName}
            onChange={handleChange}
            maxLength={150}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={course.description}
            onChange={handleChange}
            maxLength={1000}
            rows={3}
          />

          <label>Duration (Months) *</label>
          <input
            type="number"
            name="durationInMonths"
            value={course.durationInMonths}
            onChange={handleChange}
            min="1"
            max="60"
            required
          />

          <label>Fees *</label>
          <input
            type="number"
            name="fees"
            value={course.fees}
            onChange={handleChange}
            min="0"
            max="99999999"
            step="0.01"
            required
          />

          <label>Image URL</label>
          <input
            type="url"
            name="imageUrl"
            value={course.imageUrl}
            onChange={handleChange}
            maxLength={500}
            placeholder="https://example.com/course.jpg"
          />

          <div className="course-form-actions">
            <button type="submit" className="course-save-btn">
              {editingId !== null ? "Update Course" : "Save Course"}
            </button>

            <button
              type="button"
              className="course-cancel-btn"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="course-table-container">
        <h3>Course List</h3>

        {loading ? (
          <p>Loading courses...</p>
        ) : courses.length === 0 ? (
          <p>No courses found.</p>
        ) : (
          <table className="course-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Description</th>
                <th>Duration</th>
                <th>Fees</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {courses.map((item) => {
                const id = item.courseId ?? item.CourseId;
                const name = item.courseName ?? item.CourseName;
                const image = item.imageUrl ?? item.ImageUrl;
                const description =
                  item.description ?? item.Description;
                const duration =
                  item.durationInMonths ?? item.DurationInMonths;
                const fees = item.fees ?? item.Fees;

                return (
                  <tr key={id}>
                    <td>
                      {image ? (
                        <a
                          href={image}
                          target="_blank"
                          rel="noreferrer"
                          title="Open course image"
                        >
                          <img
                            className="course-image"
                            src={image}
                            alt={name || "Course"}
                          />
                        </a>
                      ) : (
                        "No image"
                      )}
                    </td>

                    <td>{name}</td>
                    <td>{description || "-"}</td>
                    <td>{duration} months</td>
                    <td>₹{fees}</td>

                    <td className="course-actions">
                      <button
                        className="course-edit-btn"
                        onClick={() => openEditForm(item)}
                      >
                        Edit
                      </button>

                      <button
                        className="course-delete-btn"
                        onClick={() => handleDelete(id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Course;