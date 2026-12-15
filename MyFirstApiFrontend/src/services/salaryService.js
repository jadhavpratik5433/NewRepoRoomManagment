import axios from "axios";

const API_URL = "https://localhost:7160/api/Salary";

// ADMIN: Get payment history using Employee ID
export const getSalaryByEmployeeId = async (employeeId) => {
    const token = localStorage.getItem("adminToken");

    const response = await axios.get(
        `${API_URL}/Employee/${employeeId}`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};

// ADMIN: Add payment
export const addSalary = async (salaryData) => {
    const token = localStorage.getItem("adminToken");

    const response = await axios.post(
        `${API_URL}/AddSalary`,
        salaryData,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};

// STUDENT: Get logged-in student's payment history
export const getMyPayments = async () => {
    const token = localStorage.getItem("token");

    const response = await axios.get(
        `${API_URL}/Employee`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};