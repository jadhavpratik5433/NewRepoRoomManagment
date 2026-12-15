const API_URL = "https://localhost:7160/api/Course";

const getHeaders = () => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
        throw new Error(
            "Admin token not found. Please login as Admin again."
        );
    }

    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
    };
};

const handleResponse = async (response) => {
    const text = await response.text();

    let data = null;

    try {
        data = text ? JSON.parse(text) : null;
    } catch {
        data = text;
    }

    if (!response.ok) {
        if (response.status === 401) {
            throw new Error(
                "401 Unauthorized: Admin token invalid, expired, or rejected."
            );
        }

        if (response.status === 403) {
            throw new Error(
                "403 Forbidden: Admin role is missing or insufficient."
            );
        }

        throw new Error(
            data?.message ||
            data?.title ||
            data ||
            "Course API request failed."
        );
    }

    return data;
};

// GET ALL COURSES - Student and Admin can view courses
export const getAllCourses = async () => {
    const response = await fetch(
        `${API_URL}/GetAllCourses`,
        {
            method: "GET",
        }
    );

    return handleResponse(response);
};

// ADD COURSE - Admin only
export const addCourse = async (course) => {
    const response = await fetch(
        `${API_URL}/AddCourse`,
        {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(course),
        }
    );

    return handleResponse(response);
};

// UPDATE COURSE - Admin only
export const updateCourse = async (id, course) => {
    const response = await fetch(
        `${API_URL}/UpdateCourse/${id}`,
        {
            method: "PUT",
            headers: getHeaders(),
            body: JSON.stringify(course),
        }
    );

    return handleResponse(response);
};

// DELETE COURSE - Admin only
export const deleteCourse = async (id) => {
    const response = await fetch(
        `${API_URL}/DeleteCourse/${id}`,
        {
            method: "DELETE",
            headers: getHeaders(),
        }
    );

    return handleResponse(response);
};