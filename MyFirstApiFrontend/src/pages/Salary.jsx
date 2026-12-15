import React, { useEffect, useState } from "react";
import { getMyPayments } from "../services/salaryService";

const Salary = () => {
    const [salaryDetails, setSalaryDetails] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchPaymentHistory = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getMyPayments();

                if (response.status && response.data) {
                    setSalaryDetails(response.data);
                } else {
                    setSalaryDetails([]);
                    setError(
                        response.message || "Payment History Not Found"
                    );
                }
            } catch (err) {
                console.error("Payment History Error:", err);

                setSalaryDetails([]);

                setError(
                    err.response?.data?.message ||
                    "Unable to load Payment History"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchPaymentHistory();
    }, []);

    return (
        <div style={{ padding: "30px" }}>
            <h2>My Payment History</h2>

            {loading && <p>Loading Payment History...</p>}

            {error && (
                <p style={{ color: "red" }}>{error}</p>
            )}

            {!loading && !error && salaryDetails.length === 0 && (
                <p>No Payment History Available.</p>
            )}

            {!loading && salaryDetails.length > 0 && (
                <div style={{ overflowX: "auto" }}>
                    <table style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        marginTop: "20px"
                    }}>
                        <thead>
                            <tr>
                                <th style={cellStyle}>Payment Month</th>
                                <th style={cellStyle}>Payment Date</th>
                                <th style={cellStyle}>Amount</th>
                                <th style={cellStyle}>Status</th>
                                <th style={cellStyle}>Remarks</th>
                            </tr>
                        </thead>

                        <tbody>
                            {salaryDetails.map((salary, index) => (
                                <tr key={index}>
                                    <td style={cellStyle}>
                                        {salary.salaryMonth
                                            ? new Date(salary.salaryMonth)
                                                .toLocaleDateString()
                                            : "-"}
                                    </td>

                                    <td style={cellStyle}>
                                        {salary.salaryDate
                                            ? new Date(salary.salaryDate)
                                                .toLocaleDateString()
                                            : "-"}
                                    </td>

                                    <td style={cellStyle}>
                                        ₹{salary.amount}
                                    </td>

                                    <td style={cellStyle}>
                                        {salary.paymentStatus}
                                    </td>

                                    <td style={cellStyle}>
                                        {salary.remarks || "-"}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

const cellStyle = {
    border: "1px solid #ddd",
    padding: "12px",
    textAlign: "left"
};

export default Salary;