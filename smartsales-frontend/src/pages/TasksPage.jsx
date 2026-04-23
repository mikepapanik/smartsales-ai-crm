import { useCallback, useEffect, useMemo, useState } from "react";
import axiosClient from "../api/axiosClient";

const INITIAL_FORM_STATE = {
    title: "",
    description: "",
    status: "TODO",
    dueDate: "",
    leadId: "",
};

const TASK_STATUS_OPTIONS = ["TODO", "IN_PROGRESS", "DONE", "BLOCKED", "CANCELLED"];

const extractErrorMessage = (err, fallbackMessage) =>
    err.response?.data?.error ||
    err.response?.data?.message ||
    (typeof err.response?.data === "string" ? err.response.data : null) ||
    fallbackMessage;

function TasksPage() {
    const [tasks, setTasks] = useState([]);
    const [form, setForm] = useState(INITIAL_FORM_STATE);
    const [editingTaskId, setEditingTaskId] = useState(null);
    const [editForm, setEditForm] = useState(INITIAL_FORM_STATE);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    const [error, setError] = useState("");
    const [submitError, setSubmitError] = useState("");
    const [updateError, setUpdateError] = useState("");

    const loadTasks = useCallback(async () => {
        try {
            setIsLoading(true);
            setError("");

            const { data } = await axiosClient.get("/tasks");
            setTasks(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(extractErrorMessage(err, "Failed to load tasks."));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadTasks();
    }, [loadTasks]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;

        setEditForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.title.trim()) {
            setSubmitError("Task title is required.");
            return;
        }

        if (!form.dueDate.trim()) {
            setSubmitError("Due date is required.");
            return;
        }

        try {
            setIsSubmitting(true);
            setSubmitError("");

            await axiosClient.post("/tasks", {
                title: form.title.trim(),
                description: form.description.trim(),
                status: form.status,
                dueDate: form.dueDate,
                leadId: form.leadId.trim() ? Number(form.leadId) : null,
            });

            setForm(INITIAL_FORM_STATE);
            await loadTasks();
        } catch (err) {
            setSubmitError(extractErrorMessage(err, "Failed to create task."));
        } finally {
            setIsSubmitting(false);
        }
    };

    const startEditingTask = (task) => {
        const normalizedDueDate = task?.dueDate
            ? new Date(task.dueDate).toISOString().slice(0, 16)
            : "";

        setEditingTaskId(task.id);
        setUpdateError("");
        setEditForm({
            title: task.title || "",
            description: task.description || "",
            status: task.status || "TODO",
            dueDate: normalizedDueDate,
            leadId: task.leadId ? String(task.leadId) : "",
        });
    };

    const cancelEditingTask = () => {
        setEditingTaskId(null);
        setEditForm(INITIAL_FORM_STATE);
        setUpdateError("");
    };

    const handleUpdateTask = async (e) => {
        e.preventDefault();

        if (!editForm.title.trim()) {
            setUpdateError("Task title is required.");
            return;
        }

        if (!editForm.dueDate.trim()) {
            setUpdateError("Due date is required.");
            return;
        }

        try {
            setIsUpdating(true);
            setUpdateError("");

            await axiosClient.put(`/tasks/${editingTaskId}`, {
                title: editForm.title.trim(),
                description: editForm.description.trim(),
                status: editForm.status,
                dueDate: editForm.dueDate,
                leadId: editForm.leadId.trim() ? Number(editForm.leadId) : null,
            });

            setEditingTaskId(null);
            setEditForm(INITIAL_FORM_STATE);
            await loadTasks();
        } catch (err) {
            setUpdateError(extractErrorMessage(err, "Failed to update task."));
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDeleteTask = async (taskId) => {
        const confirmed = window.confirm("Are you sure you want to delete this task?");
        if (!confirmed) {
            return;
        }

        try {
            await axiosClient.delete(`/tasks/${taskId}`);

            if (editingTaskId === taskId) {
                cancelEditingTask();
            }

            await loadTasks();
        } catch (err) {
            setError(extractErrorMessage(err, "Failed to delete task."));
        }
    };

    const filteredTasks = useMemo(() => {
        return tasks.filter((task) => {
            const matchesStatus =
                statusFilter === "ALL" ? true : task.status === statusFilter;

            const normalizedSearch = searchTerm.trim().toLowerCase();

            const matchesSearch =
                !normalizedSearch ||
                task.title?.toLowerCase().includes(normalizedSearch) ||
                task.description?.toLowerCase().includes(normalizedSearch) ||
                task.userFullName?.toLowerCase().includes(normalizedSearch) ||
                task.leadFullName?.toLowerCase().includes(normalizedSearch);

            return matchesStatus && matchesSearch;
        });
    }, [tasks, searchTerm, statusFilter]);

    const formatDate = (dateValue) => {
        if (!dateValue) {
            return "—";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return dateValue;
        }

        return date.toLocaleString();
    };

    const getStatusBadgeStyle = (status) => {
        const normalizedStatus = String(status || "").toUpperCase();

        const baseStyle = {
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "7px 12px",
            borderRadius: "999px",
            fontSize: "12px",
            fontWeight: 700,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            border: "1px solid transparent",
            width: "fit-content",
            whiteSpace: "nowrap",
        };

        if (normalizedStatus === "DONE") {
            return {
                ...baseStyle,
                backgroundColor: "#ecfdf5",
                color: "#047857",
                borderColor: "#a7f3d0",
            };
        }

        if (normalizedStatus === "IN_PROGRESS") {
            return {
                ...baseStyle,
                backgroundColor: "#eff6ff",
                color: "#1d4ed8",
                borderColor: "#bfdbfe",
            };
        }

        if (normalizedStatus === "BLOCKED") {
            return {
                ...baseStyle,
                backgroundColor: "#fff7ed",
                color: "#c2410c",
                borderColor: "#fdba74",
            };
        }

        if (normalizedStatus === "CANCELLED") {
            return {
                ...baseStyle,
                backgroundColor: "#fef2f2",
                color: "#b91c1c",
                borderColor: "#fecaca",
            };
        }

        return {
            ...baseStyle,
            backgroundColor: "#f8fafc",
            color: "#475569",
            borderColor: "#cbd5e1",
        };
    };

    const pageStyle = {
        display: "flex",
        flexDirection: "column",
        gap: "24px",
    };

    const heroStyle = {
        background: "linear-gradient(135deg, #111827 0%, #7c3aed 100%)",
        color: "#ffffff",
        borderRadius: "24px",
        padding: "32px",
        boxShadow: "0 18px 40px rgba(76, 29, 149, 0.18)",
        display: "flex",
        justifyContent: "space-between",
        gap: "24px",
        flexWrap: "wrap",
    };

    const heroTextStyle = {
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        maxWidth: "760px",
    };

    const eyebrowStyle = {
        margin: 0,
        fontSize: "13px",
        fontWeight: 700,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: "rgba(255,255,255,0.75)",
    };

    const titleStyle = {
        margin: 0,
        fontSize: "34px",
        fontWeight: 800,
        lineHeight: 1.15,
        letterSpacing: "-0.03em",
    };

    const subtitleStyle = {
        margin: 0,
        fontSize: "15px",
        lineHeight: 1.7,
        color: "rgba(255,255,255,0.84)",
        maxWidth: "680px",
    };

    const heroAsideStyle = {
        minWidth: "220px",
        flex: "0 0 auto",
        alignSelf: "stretch",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: "10px",
        padding: "18px 20px",
        borderRadius: "18px",
        background: "rgba(255,255,255,0.10)",
        border: "1px solid rgba(255,255,255,0.14)",
        backdropFilter: "blur(8px)",
    };

    const heroAsideLabelStyle = {
        margin: 0,
        fontSize: "12px",
        fontWeight: 700,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: "rgba(255,255,255,0.72)",
    };

    const heroAsideValueStyle = {
        margin: 0,
        fontSize: "20px",
        fontWeight: 700,
        color: "#ffffff",
        lineHeight: 1.3,
        wordBreak: "break-word",
    };

    const sectionStyle = {
        backgroundColor: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "20px",
        padding: "24px",
        boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
    };

    const headerStyle = {
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        marginBottom: "18px",
    };

    const sectionTitleStyle = {
        margin: 0,
        fontSize: "22px",
        fontWeight: 800,
        color: "#111827",
        letterSpacing: "-0.02em",
    };

    const sectionSubtitleStyle = {
        margin: 0,
        fontSize: "14px",
        color: "#6b7280",
        lineHeight: 1.6,
    };

    const formGridStyle = {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "14px",
        marginTop: "20px",
    };

    const fullWidthStyle = {
        gridColumn: "1 / -1",
    };

    const inputStyle = {
        width: "100%",
        padding: "12px 14px",
        borderRadius: "12px",
        border: "1px solid #d1d5db",
        fontSize: "14px",
        boxSizing: "border-box",
        backgroundColor: "#ffffff",
    };

    const textareaStyle = {
        ...inputStyle,
        minHeight: "120px",
        resize: "vertical",
        fontFamily: "inherit",
    };

    const buttonStyle = {
        border: "none",
        backgroundColor: isSubmitting ? "#9ca3af" : "#111827",
        color: "#ffffff",
        padding: "12px 18px",
        borderRadius: "12px",
        fontSize: "14px",
        fontWeight: 700,
        cursor: isSubmitting ? "not-allowed" : "pointer",
        boxShadow: isSubmitting ? "none" : "0 8px 18px rgba(17, 24, 39, 0.16)",
    };

    const editButtonStyle = {
        border: "1px solid #d1d5db",
        backgroundColor: "#ffffff",
        color: "#111827",
        padding: "9px 14px",
        borderRadius: "10px",
        fontSize: "13px",
        fontWeight: 700,
        cursor: "pointer",
    };

    const deleteButtonStyle = {
        border: "none",
        backgroundColor: "#dc2626",
        color: "#ffffff",
        padding: "9px 14px",
        borderRadius: "10px",
        fontSize: "13px",
        fontWeight: 700,
        cursor: "pointer",
        boxShadow: "0 8px 18px rgba(220, 38, 38, 0.16)",
    };

    const cancelButtonStyle = {
        border: "1px solid #d1d5db",
        backgroundColor: "#ffffff",
        color: "#374151",
        padding: "12px 18px",
        borderRadius: "12px",
        fontSize: "14px",
        fontWeight: 700,
        cursor: "pointer",
    };

    const toolbarStyle = {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "14px",
        marginTop: "20px",
        marginBottom: "20px",
    };

    const tasksListStyle = {
        listStyle: "none",
        padding: 0,
        margin: 0,
        display: "flex",
        flexDirection: "column",
        gap: "14px",
    };

    const taskItemStyle = {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: "16px",
        padding: "18px",
        border: "1px solid #e5e7eb",
        borderRadius: "16px",
        backgroundColor: "#f8fafc",
        flexWrap: "wrap",
    };

    const taskInfoStyle = {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        flex: 1,
        minWidth: "240px",
    };

    const taskTitleStyle = {
        margin: 0,
        color: "#111827",
        fontSize: "17px",
        fontWeight: 800,
        letterSpacing: "-0.02em",
    };

    const taskMetaStyle = {
        margin: 0,
        color: "#6b7280",
        fontSize: "14px",
        lineHeight: 1.6,
    };

    const taskStatsStyle = {
        display: "flex",
        flexWrap: "wrap",
        gap: "10px",
        marginTop: "2px",
    };

    const taskStatChipStyle = {
        padding: "7px 10px",
        borderRadius: "999px",
        backgroundColor: "#ffffff",
        border: "1px solid #e5e7eb",
        color: "#374151",
        fontSize: "12px",
        fontWeight: 700,
    };

    const rightSideStyle = {
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: "10px",
        minWidth: "170px",
    };

    const rightMetaStyle = {
        margin: 0,
        fontSize: "13px",
        color: "#6b7280",
        textAlign: "right",
        lineHeight: 1.6,
    };

    const actionsRowStyle = {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        flexWrap: "wrap",
        justifyContent: "flex-end",
    };

    const messageBoxStyle = {
        backgroundColor: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "16px",
        padding: "18px 20px",
        color: "#374151",
        boxShadow: "0 8px 22px rgba(15, 23, 42, 0.05)",
    };

    const errorBoxStyle = {
        ...messageBoxStyle,
        border: "1px solid #fecaca",
        color: "#b91c1c",
        backgroundColor: "#fef2f2",
        boxShadow: "none",
    };

    return (
        <div style={pageStyle}>
            <section style={heroStyle}>
                <div style={heroTextStyle}>
                    <p style={eyebrowStyle}>Task Execution</p>
                    <h1 style={titleStyle}>Turn follow-ups into consistent sales execution</h1>
                    <p style={subtitleStyle}>
                        Organize deadlines, lead-related actions, and operational priorities so your sales pipeline keeps moving without losing momentum.
                    </p>
                </div>

                <div style={heroAsideStyle}>
                    <p style={heroAsideLabelStyle}>Total Tasks</p>
                    <p style={heroAsideValueStyle}>{tasks.length}</p>
                </div>
            </section>

            <section style={sectionStyle}>
                <div style={headerStyle}>
                    <h2 style={sectionTitleStyle}>Create a new task</h2>
                    <p style={sectionSubtitleStyle}>
                        Add action items for your sales workflow, deadlines, and lead-specific follow-ups.
                    </p>
                </div>

                <form onSubmit={handleSubmit} style={formGridStyle}>
                    <input
                        name="title"
                        placeholder="Task title"
                        value={form.title}
                        onChange={handleChange}
                        style={inputStyle}
                    />

                    <select
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                        style={inputStyle}
                    >
                        {TASK_STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                                {status}
                            </option>
                        ))}
                    </select>

                    <input
                        name="dueDate"
                        type="datetime-local"
                        value={form.dueDate}
                        onChange={handleChange}
                        style={inputStyle}
                    />

                    <input
                        name="leadId"
                        type="number"
                        min="1"
                        placeholder="Lead ID (optional)"
                        value={form.leadId}
                        onChange={handleChange}
                        style={inputStyle}
                    />

                    <textarea
                        name="description"
                        placeholder="Task description"
                        value={form.description}
                        onChange={handleChange}
                        style={{ ...textareaStyle, ...fullWidthStyle }}
                    />

                    {submitError ? (
                        <div style={{ ...errorBoxStyle, ...fullWidthStyle }}>{submitError}</div>
                    ) : null}

                    <div style={fullWidthStyle}>
                        <button type="submit" disabled={isSubmitting} style={buttonStyle}>
                            {isSubmitting ? "Saving..." : "Add Task"}
                        </button>
                    </div>
                </form>
            </section>

            <section style={sectionStyle}>
                <div style={headerStyle}>
                    <h2 style={sectionTitleStyle}>Task directory</h2>
                    <p style={sectionSubtitleStyle}>
                        Review current work, task ownership, lead associations, and completion timing.
                    </p>
                </div>

                <div style={toolbarStyle}>
                    <input
                        type="text"
                        placeholder="Search by title, description, assignee or lead..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={inputStyle}
                    />

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        style={inputStyle}
                    >
                        <option value="ALL">All statuses</option>
                        {TASK_STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                                {status}
                            </option>
                        ))}
                    </select>
                </div>

                {isLoading ? (
                    <div style={messageBoxStyle}>Loading tasks...</div>
                ) : error ? (
                    <div style={errorBoxStyle}>{error}</div>
                ) : filteredTasks.length === 0 ? (
                    <div style={messageBoxStyle}>
                        No tasks match your current filters. Try another search or create a new task.
                    </div>
                ) : (
                    <ul style={tasksListStyle}>
                        {filteredTasks.map((task) => (
                            <li key={task.id} style={taskItemStyle}>
                                {editingTaskId === task.id ? (
                                    <div style={{ width: "100%" }}>
                                        <form onSubmit={handleUpdateTask} style={formGridStyle}>
                                            <input
                                                name="title"
                                                placeholder="Task title"
                                                value={editForm.title}
                                                onChange={handleEditChange}
                                                style={inputStyle}
                                            />

                                            <select
                                                name="status"
                                                value={editForm.status}
                                                onChange={handleEditChange}
                                                style={inputStyle}
                                            >
                                                {TASK_STATUS_OPTIONS.map((status) => (
                                                    <option key={status} value={status}>
                                                        {status}
                                                    </option>
                                                ))}
                                            </select>

                                            <input
                                                name="dueDate"
                                                type="datetime-local"
                                                value={editForm.dueDate}
                                                onChange={handleEditChange}
                                                style={inputStyle}
                                            />

                                            <input
                                                name="leadId"
                                                type="number"
                                                min="1"
                                                placeholder="Lead ID (optional)"
                                                value={editForm.leadId}
                                                onChange={handleEditChange}
                                                style={inputStyle}
                                            />

                                            <textarea
                                                name="description"
                                                placeholder="Task description"
                                                value={editForm.description}
                                                onChange={handleEditChange}
                                                style={{ ...textareaStyle, ...fullWidthStyle }}
                                            />

                                            {updateError ? (
                                                <div style={{ ...errorBoxStyle, ...fullWidthStyle }}>
                                                    {updateError}
                                                </div>
                                            ) : null}

                                            <div
                                                style={{
                                                    ...fullWidthStyle,
                                                    display: "flex",
                                                    gap: "10px",
                                                    flexWrap: "wrap",
                                                }}
                                            >
                                                <button
                                                    type="submit"
                                                    disabled={isUpdating}
                                                    style={{
                                                        ...buttonStyle,
                                                        backgroundColor: isUpdating ? "#9ca3af" : "#111827",
                                                    }}
                                                >
                                                    {isUpdating ? "Updating..." : "Save Changes"}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={cancelEditingTask}
                                                    style={cancelButtonStyle}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                ) : (
                                    <>
                                        <div style={taskInfoStyle}>
                                            <h3 style={taskTitleStyle}>{task.title || "Untitled task"}</h3>

                                            <p style={taskMetaStyle}>
                                                {task.description || "No description provided."}
                                            </p>

                                            <div style={taskStatsStyle}>
                                                <span style={taskStatChipStyle}>
                                                    Due: {formatDate(task.dueDate)}
                                                </span>

                                                {task.completedAt ? (
                                                    <span style={taskStatChipStyle}>
                                                        Completed: {formatDate(task.completedAt)}
                                                    </span>
                                                ) : null}
                                            </div>
                                        </div>

                                        <div style={rightSideStyle}>
                                            <span style={getStatusBadgeStyle(task.status)}>
                                                {task.status || "UNKNOWN"}
                                            </span>

                                            <p style={rightMetaStyle}>
                                                Assignee: {task.userFullName || "—"}
                                            </p>

                                            {task.leadFullName ? (
                                                <p style={rightMetaStyle}>
                                                    Lead: {task.leadFullName}
                                                </p>
                                            ) : null}

                                            <div style={actionsRowStyle}>
                                                <button
                                                    type="button"
                                                    onClick={() => startEditingTask(task)}
                                                    style={editButtonStyle}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteTask(task.id)}
                                                    style={deleteButtonStyle}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}

export default TasksPage;