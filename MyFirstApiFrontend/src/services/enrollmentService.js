
const API_URL = "https://localhost:7160/api/Enrollment";

// Get Student Token
const getHeaders = () => {
    const token = localStorage.getItem("token");

    return {
        "Content-Type": "application/json",
        ...(token && {
            Authorization: `Bearer ${token}`
        })
    };
};

// Handle API Response
const handleResponse = async (response) => {
    const text = await response.text();

    console.log("API Status:", response.status);
    console.log("API Response:", text);

    let data = null;

    try {
        data = text ? JSON.parse(text) : null;
    } catch {
        throw new Error(
            `Invalid API response. Status: ${response.status}. Response: ${text.substring(0, 300)}`
        );
    }

    if (!response.ok) {
        throw new Error(
            data?.message ||
            data?.Message ||
            data?.title ||
            "Enrollment API request failed."
        );
    }

    return data;
};
// Enroll Student in Course
export const enrollCourse = async (courseId) => {
    const response = await fetch(
        `${API_URL}/EnrollCourse`,
        {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({
                courseId: courseId
            })
        }
    );

    return handleResponse(response);
};

// Get Logged-in Student Enrollments
export const getMyCourses = async () => {
    const response = await fetch(
        `${API_URL}/GetMyCourses`,
        {
            method: "GET",
            headers: getHeaders()
        }
    );

    return handleResponse(response);
};
