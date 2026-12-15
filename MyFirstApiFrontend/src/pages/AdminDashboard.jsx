import { useEffect, useState } from "react";
import "../css/AdminDashboard.css";
import Course from "./Course";

const API_URL = "https://localhost:7160/api/Employee";
const SALARY_API_URL = "https://localhost:7160/api/Salary";

const emptyEmployee = {
    id: "",
    name: "",
    emailAddress: "",
    department: "",
    position: "",
    dob: ""
};

const emptyPayment = {
    amount: "",
    salaryMonth: new Date().toISOString().slice(0, 10),
    salaryDate: new Date().toISOString().slice(0, 10),
    paymentStatus: "Paid",
    remarks: ""
};

function AdminDashboard({ onLogout }) {
    const [activeSection, setActiveSection] = useState("employees");
    const [employees, setEmployees] = useState([]);
    const [form, setForm] = useState(emptyEmployee);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Payment Popup States
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [payments, setPayments] = useState([]);
    const [paymentForm, setPaymentForm] = useState(emptyPayment);
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [paymentSaving, setPaymentSaving] = useState(false);
    const [paymentError, setPaymentError] = useState("");
    const [paymentMessage, setPaymentMessage] = useState("");

    const getHeaders = () => {
        const token = localStorage.getItem("adminToken");

        return {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        };
    };

    const getResponseData = (result) =>
        result?.data ?? result?.Data ?? result?.result ?? result?.Result ?? null;

    const loadEmployees = async () => {
        setLoading(true);
        setError("");
        setMessage("");

        try {
            const response = await fetch(
                `${API_URL}/GetAllEmployees`,
                {
                    method: "GET",
                    headers: getHeaders()
                }
            );

            const result = await response.json();

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    response.status === 401
                        ? "Login session invalid or expired. Please log in again."
                        : "You do not have permission to view employees."
                );
            }

            if (!response.ok) {
                throw new Error(result?.message || "Could not load employees.");
            }

            const data = getResponseData(result);

            if (Array.isArray(data)) {
                setEmployees(data);
            } else if (Array.isArray(result)) {
                setEmployees(result);
            } else {
                setEmployees([]);
                setMessage(result?.message || result?.Message || "No employees found.");
            }
        } catch (err) {
            setError(err.message || "Unable to connect to Employee API.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadEmployees();
    }, []);

    // ================= PAYMENT FUNCTIONS =================

    const openPaymentPopup = async (employee) => {
        const employeeId = employee.id ?? employee.Id;

        if (!employeeId) {
            setError("Employee ID not found.");
            return;
        }

        setSelectedEmployee(employee);
        setPayments([]);
        setPaymentForm({ ...emptyPayment });
        setPaymentError("");
        setPaymentMessage("");
        setPaymentLoading(true);

        try {
            const response = await fetch(
                `${SALARY_API_URL}/Employee/${employeeId}`,
                {
                    method: "GET",
                    headers: getHeaders()
                }
            );

            // Existing API returns 404 when no payment records exist.
            if (response.status === 404) {
                setPayments([]);
                return;
            }

            const result = await response.json();

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    response.status === 401
                        ? "Admin session expired. Please login again."
                        : "You do not have permission to view payments."
                );
            }

            if (!response.ok) {
                throw new Error(
                    result?.message || result?.Message || "Unable to load payment history."
                );
            }

            const data = getResponseData(result);

            if (Array.isArray(data)) {
                setPayments(data);
            } else if (Array.isArray(result)) {
                setPayments(result);
            } else {
                setPayments([]);
            }
        } catch (err) {
            setPaymentError(err.message || "Unable to load payment history.");
        } finally {
            setPaymentLoading(false);
        }
    };

    const handlePaymentInputChange = (e) => {
        const { name, value } = e.target;

        setPaymentForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleAddPayment = async (e) => {
        e.preventDefault();

        if (!selectedEmployee) {
            setPaymentError("Please select an employee.");
            return;
        }

        if (!paymentForm.amount || Number(paymentForm.amount) <= 0) {
            setPaymentError("Please enter a valid payment amount.");
            return;
        }

        setPaymentSaving(true);
        setPaymentError("");
        setPaymentMessage("");

        const employeeId = selectedEmployee.id ?? selectedEmployee.Id;

        const paymentDto = {
            employeeId: employeeId,
            amount: Number(paymentForm.amount),
            salaryMonth: paymentForm.salaryMonth,
            salaryDate: paymentForm.salaryDate || null,
            paymentStatus: paymentForm.paymentStatus,
            remarks: paymentForm.remarks
        };

        try {
            const response = await fetch(
                `${SALARY_API_URL}/AddSalary`,
                {
                    method: "POST",
                    headers: getHeaders(),
                    body: JSON.stringify(paymentDto)
                }
            );

            const result = await response.json();

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    response.status === 401
                        ? "Admin session expired. Please login again."
                        : "You do not have permission to add payment."
                );
            }

            if (!response.ok) {
                throw new Error(
                    result?.message || result?.Message || "Unable to save payment."
                );
            }

            const responseMessage =
                result?.message ?? result?.Message ?? "";

            setPaymentMessage(
                responseMessage || "Payment added successfully."
            );

            // Reset form. Old payment records remain in database.
            setPaymentForm({ ...emptyPayment });

            // Reload payment history.
            await openPaymentPopup(selectedEmployee);

            setPaymentMessage("Payment added successfully.");
        } catch (err) {
            setPaymentError(err.message || "Unable to save payment.");
        } finally {
            setPaymentSaving(false);
        }
    };

    const closePaymentPopup = () => {
        setSelectedEmployee(null);
        setPayments([]);
        setPaymentForm({ ...emptyPayment });
        setPaymentError("");
        setPaymentMessage("");
    };

    const totalPaid = payments.reduce(
        (total, payment) =>
            total + Number(payment.amount ?? payment.Amount ?? 0),
        0
    );

    // ================= EMPLOYEE FUNCTIONS =================

    const openAddForm = () => {
        setForm({ ...emptyEmployee });
        setIsEditing(false);
        setError("");
        setMessage("");
        setActiveSection("addEmployee");
    };

    const openEditForm = (employee) => {
        setForm({
            id: employee.id ?? employee.Id ?? "",
            name: employee.name ?? employee.Name ?? "",
            emailAddress: employee.emailAddress ?? employee.EmailAddress ?? "",
            department: employee.department ?? employee.Department ?? "",
            position: employee.position ?? employee.Position ?? "",
            dob: (employee.dob ?? employee.DOB ?? "").toString().slice(0, 10)
        });

        setIsEditing(true);
        setError("");
        setMessage("");
        setActiveSection("addEmployee");
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        setMessage("");

        const employeeDto = {
            id: form.id || "00000000-0000-0000-0000-000000000000",
            name: form.name.trim(),
            emailAddress: form.emailAddress.trim(),
            department: form.department.trim(),
            position: form.position.trim(),
            dob: form.dob || null
        };

        try {
            const response = await fetch(
                `${API_URL}/${isEditing ? "UpdateEmployee" : "CreateEmployee"}`,
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: getHeaders(),
                    body: JSON.stringify(employeeDto)
                }
            );

            const result = await response.json();

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    response.status === 401
                        ? "Login session invalid or expired. Please log in again."
                        : "You do not have permission to save employees."
                );
            }

            if (!response.ok) {
                throw new Error(result?.message || "Unable to save employee.");
            }

            const responseMessage = result?.message ?? result?.Message ?? "";
            const responseSuccess = result?.success ?? result?.Success;

            if (responseSuccess === false) {
                throw new Error(responseMessage || "Employee operation failed.");
            }

            setMessage(
                responseMessage ||
                (isEditing
                    ? "Employee updated successfully."
                    : "Employee created successfully.")
            );

            setForm({ ...emptyEmployee });
            setIsEditing(false);
            setActiveSection("employees");
            await loadEmployees();
        } catch (err) {
            setError(err.message || "Unable to save employee.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (employee) => {
        const employeeId = employee.id ?? employee.Id;
        const employeeName = employee.name ?? employee.Name ?? "this employee";

        if (!employeeId) {
            setError("Employee ID was not found. Cannot delete this employee.");
            return;
        }

        if (!window.confirm(`Are you sure you want to delete ${employeeName}?`)) {
            return;
        }

        setError("");
        setMessage("");

        try {
            const response = await fetch(
                `${API_URL}/DeleteEmployee?id=${encodeURIComponent(employeeId)}`,
                {
                    method: "DELETE",
                    headers: getHeaders()
                }
            );

            const result = await response.json();

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    response.status === 401
                        ? "Login session invalid or expired. Please log in again."
                        : "You do not have permission to delete employees."
                );
            }

            if (!response.ok) {
                throw new Error(result?.message || "Unable to delete employee.");
            }

            const responseSuccess = result?.success ?? result?.Success;

            if (responseSuccess === false) {
                throw new Error(
                    result?.message ?? result?.Message ?? "Delete operation failed."
                );
            }

            setMessage(
                result?.message ??
                result?.Message ??
                "Employee deleted successfully."
            );

            await loadEmployees();
        } catch (err) {
            setError(err.message || "Unable to delete employee.");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("adminToken");

        if (onLogout) {
            onLogout();
        }
    };

    return (
        <div className="admin-dashboard">
            <aside className="admin-sidebar">
                <div className="admin-sidebar-brand">
                    <h2>Admin Panel</h2>
                    <p>Management System</p>
                </div>

                <nav className="admin-sidebar-nav">
                    <button
                        type="button"
                        className={
                            activeSection === "employees"
                                ? "sidebar-button active"
                                : "sidebar-button"
                        }
                        onClick={() => {
                            setActiveSection("employees");
                            setError("");
                            setMessage("");
                            loadEmployees();
                        }}
                    >
                        <span>👥</span>
                        Employee List
                    </button>

                    <button
                        type="button"
                        className={
                            activeSection === "addEmployee"
                                ? "sidebar-button active"
                                : "sidebar-button"
                        }
                        onClick={openAddForm}
                    >
                        <span>➕</span>
                        Add Employee
                    </button>

                    <button
                        type="button"
                        className={
                            activeSection === "courses"
                                ? "sidebar-button active"
                                : "sidebar-button"
                        }
                        onClick={() => {
                            setActiveSection("courses");
                            setError("");
                            setMessage("");
                        }}
                    >
                        <span>📚</span>
                        Courses
                    </button>
                </nav>

                <button
                    type="button"
                    className="admin-logout-button"
                    onClick={handleLogout}
                >
                    ↪ Logout
                </button>
            </aside>

            <main className="admin-main-content">
                <header className="admin-topbar">
                    <div>
                        <h1>Admin Dashboard</h1>
                        <p>
                            {activeSection === "courses"
                                ? "Manage your courses"
                                : "Manage your employee records"}
                        </p>
                    </div>

                    <div className="admin-profile">
                        <span className="admin-profile-icon">A</span>
                        <span>Administrator</span>
                    </div>
                </header>

                {error && (
                    <div className="admin-alert admin-alert-error" role="alert">
                        {error}
                    </div>
                )}

                {message && activeSection !== "courses" && (
                    <div className="admin-alert admin-alert-success" role="status">
                        {message}
                    </div>
                )}

                {activeSection === "employees" && (
                    <section className="admin-content-section">
                        <div className="admin-section-heading">
                            <div>
                                <h2>Employee Management</h2>
                                <p>View and manage all employees.</p>
                            </div>

                            <button
                                type="button"
                                className="admin-primary-button"
                                onClick={openAddForm}
                            >
                                + Add Employee
                            </button>
                        </div>

                        <div className="employee-summary-card">
                            <div className="employee-summary-icon">👥</div>
                            <div>
                                <p>Total Employees</p>
                                <h3>{employees.length}</h3>
                            </div>
                        </div>

                        <div className="employee-table-card">
                            <div className="employee-table-heading">
                                <h3>Employee List</h3>

                                <button
                                    type="button"
                                    className="admin-secondary-button"
                                    onClick={loadEmployees}
                                    disabled={loading}
                                >
                                    {loading ? "Loading..." : "↻ Refresh"}
                                </button>
                            </div>

                            {loading ? (
                                <p className="employee-status">Loading employees...</p>
                            ) : employees.length === 0 ? (
                                <p className="employee-status">
                                    No employees found. Click Add Employee to create one.
                                </p>
                            ) : (
                                <div className="employee-table-wrapper">
                                    <table className="employee-table">
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Email</th>
                                                <th>Department</th>
                                                <th>Position</th>
                                                <th>DOB</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {employees.map((employee) => {
                                                const id = employee.id ?? employee.Id;

                                                return (
                                                    <tr key={id}>
                                                        <td>
                                                            <button
                                                                type="button"
                                                                onClick={() => openPaymentPopup(employee)}
                                                                style={{
                                                                    border: "none",
                                                                    background: "none",
                                                                    color: "#2563eb",
                                                                    cursor: "pointer",
                                                                    textDecoration: "underline",
                                                                    fontWeight: "600"
                                                                }}
                                                            >
                                                                {employee.name ?? employee.Name ?? "-"}
                                                            </button>
                                                        </td>

                                                        <td>{employee.emailAddress ?? employee.EmailAddress ?? "-"}</td>
                                                        <td>{employee.department ?? employee.Department ?? "-"}</td>
                                                        <td>{employee.position ?? employee.Position ?? "-"}</td>
                                                        <td>
                                                            {(employee.dob ?? employee.DOB ?? "")
                                                                .toString()
                                                                .slice(0, 10) || "-"}
                                                        </td>

                                                        <td>
                                                            <div className="employee-actions">
                                                                <button
                                                                    type="button"
                                                                    className="employee-edit-button"
                                                                    onClick={() => openEditForm(employee)}
                                                                >
                                                                    Edit
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    className="employee-delete-button"
                                                                    onClick={() => handleDelete(employee)}
                                                                >
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {activeSection === "addEmployee" && (
                    <section className="admin-content-section">
                        <div className="admin-section-heading">
                            <div>
                                <h2>{isEditing ? "Edit Employee" : "Add Employee"}</h2>
                                <p>
                                    {isEditing
                                        ? "Update the employee details below."
                                        : "Enter the details to create a new employee."}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="admin-secondary-button"
                                onClick={() => {
                                    setActiveSection("employees");
                                    setForm({ ...emptyEmployee });
                                    setIsEditing(false);
                                    setError("");
                                    setMessage("");
                                }}
                            >
                                ← Back to List
                            </button>
                        </div>

                        <form className="employee-form-card" onSubmit={handleSubmit}>
                            <div className="employee-form-grid">
                                <div className="employee-form-field">
                                    <label htmlFor="employee-name">Full Name *</label>
                                    <input
                                        id="employee-name"
                                        name="name"
                                        type="text"
                                        value={form.name}
                                        onChange={handleInputChange}
                                        placeholder="Enter full name"
                                        required
                                    />
                                </div>

                                <div className="employee-form-field">
                                    <label htmlFor="employee-email">Email Address *</label>
                                    <input
                                        id="employee-email"
                                        name="emailAddress"
                                        type="email"
                                        value={form.emailAddress}
                                        onChange={handleInputChange}
                                        placeholder="Enter email address"
                                        required
                                    />
                                </div>

                                <div className="employee-form-field">
                                    <label htmlFor="employee-department">Department *</label>
                                    <input
                                        id="employee-department"
                                        name="department"
                                        type="text"
                                        value={form.department}
                                        onChange={handleInputChange}
                                        placeholder="e.g. IT"
                                        required
                                    />
                                </div>

                                <div className="employee-form-field">
                                    <label htmlFor="employee-position">Position *</label>
                                    <input
                                        id="employee-position"
                                        name="position"
                                        type="text"
                                        value={form.position}
                                        onChange={handleInputChange}
                                        placeholder="e.g. Developer"
                                        required
                                    />
                                </div>

                                <div className="employee-form-field">
                                    <label htmlFor="employee-dob">Date of Birth</label>
                                    <input
                                        id="employee-dob"
                                        name="dob"
                                        type="date"
                                        value={form.dob}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>

                            <div className="employee-form-actions">
                                <button
                                    type="button"
                                    className="admin-secondary-button"
                                    onClick={() => {
                                        setActiveSection("employees");
                                        setForm({ ...emptyEmployee });
                                        setIsEditing(false);
                                        setError("");
                                    }}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="admin-primary-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : isEditing
                                            ? "Update Employee"
                                            : "Save Employee"}
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                {activeSection === "courses" && <Course />}
            </main>

            {/* ================= PAYMENT POPUP ================= */}

            {selectedEmployee && (
                <div
                    onClick={closePaymentPopup}
                    style={{
                        position: "fixed",
                        inset: 0,
                        background: "rgba(0,0,0,0.55)",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        zIndex: 9999,
                        padding: "15px"
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            background: "#fff",
                            borderRadius: "12px",
                            width: "100%",
                            maxWidth: "850px",
                            maxHeight: "90vh",
                            overflowY: "auto",
                            padding: "25px",
                            boxShadow: "0 10px 35px rgba(0,0,0,0.25)"
                        }}
                    >
                        <div style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "20px"
                        }}>
                            <div>
                                <h2 style={{ margin: 0 }}>Payment Details</h2>
                                <p style={{ margin: "6px 0 0", color: "#666" }}>
                                    Student: {selectedEmployee.name ?? selectedEmployee.Name}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closePaymentPopup}
                                style={{
                                    border: "none",
                                    background: "#eee",
                                    borderRadius: "50%",
                                    width: "35px",
                                    height: "35px",
                                    cursor: "pointer",
                                    fontSize: "20px"
                                }}
                            >
                                ×
                            </button>
                        </div>

                        {paymentError && (
                            <div className="admin-alert admin-alert-error">
                                {paymentError}
                            </div>
                        )}

                        {paymentMessage && (
                            <div className="admin-alert admin-alert-success">
                                {paymentMessage}
                            </div>
                        )}

                        <form onSubmit={handleAddPayment}>
                            <h3>Add New Payment</h3>

                            <div className="employee-form-grid">
                                <div className="employee-form-field">
                                    <label>Amount *</label>
                                    <input
                                        type="number"
                                        name="amount"
                                        min="0.01"
                                        step="0.01"
                                        value={paymentForm.amount}
                                        onChange={handlePaymentInputChange}
                                        placeholder="Enter amount"
                                        required
                                    />
                                </div>

                                <div className="employee-form-field">
                                    <label>Payment Month *</label>
                                    <input
                                        type="date"
                                        name="salaryMonth"
                                        value={paymentForm.salaryMonth}
                                        onChange={handlePaymentInputChange}
                                        required
                                    />
                                </div>

                                <div className="employee-form-field">
                                    <label>Payment Date</label>
                                    <input
                                        type="date"
                                        name="salaryDate"
                                        value={paymentForm.salaryDate}
                                        onChange={handlePaymentInputChange}
                                    />
                                </div>

                                <div className="employee-form-field">
                                    <label>Payment Status *</label>
                                    <select
                                        name="paymentStatus"
                                        value={paymentForm.paymentStatus}
                                        onChange={handlePaymentInputChange}
                                        required
                                    >
                                        <option value="Paid">Paid</option>
                                        <option value="Pending">Pending</option>
                                    </select>
                                </div>

                                <div className="employee-form-field">
                                    <label>Remarks</label>
                                    <input
                                        type="text"
                                        name="remarks"
                                        value={paymentForm.remarks}
                                        onChange={handlePaymentInputChange}
                                        placeholder="Enter remarks"
                                    />
                                </div>
                            </div>

                            <div className="employee-form-actions">
                                <button
                                    type="submit"
                                    className="admin-primary-button"
                                    disabled={paymentSaving}
                                >
                                    {paymentSaving ? "Saving..." : "Save Payment"}
                                </button>
                            </div>
                        </form>

                        <hr style={{ margin: "25px 0" }} />

                        <h3>Payment History</h3>

                        <div style={{
                            background: "#eff6ff",
                            padding: "15px",
                            borderRadius: "8px",
                            marginBottom: "15px"
                        }}>
                            <strong>Total Paid: ₹{totalPaid.toFixed(2)}</strong>
                        </div>

                        {paymentLoading ? (
                            <p>Loading payment history...</p>
                        ) : payments.length === 0 ? (
                            <p>No payment records found for this student.</p>
                        ) : (
                            <div style={{ overflowX: "auto" }}>
                                <table className="employee-table">
                                    <thead>
                                        <tr>
                                            <th>Payment Date</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                            <th>Remarks</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {payments.map((payment, index) => (
                                            <tr key={payment.salaryId ?? payment.SalaryId ?? index}>
                                                <td>
                                                    {(payment.salaryDate ?? payment.SalaryDate ?? "")
                                                        .toString()
                                                        .slice(0, 10) || "-"}
                                                </td>
                                                <td>
                                                    ₹{Number(
                                                        payment.amount ?? payment.Amount ?? 0
                                                    ).toFixed(2)}
                                                </td>
                                                <td>
                                                    {payment.paymentStatus ?? payment.PaymentStatus ?? "-"}
                                                </td>
                                                <td>
                                                    {payment.remarks ?? payment.Remarks ?? "-"}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div style={{
                            display: "flex",
                            justifyContent: "flex-end",
                            marginTop: "20px"
                        }}>
                            <button
                                type="button"
                                className="admin-secondary-button"
                                onClick={closePaymentPopup}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminDashboard;