import { useCallback, useEffect, useMemo, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

function AdminPage() {
    const { user: currentUser } = useAuth();

    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [isLoading, setIsLoading] = useState(true);
    const [actionUserId, setActionUserId] = useState(null);

    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");

    const extractErrorMessage = (err, fallbackMessage) =>
        err.response?.data?.error ||
        err.response?.data?.message ||
        (typeof err.response?.data === "string" ? err.response.data : null) ||
        fallbackMessage;

    const loadUsers = useCallback(async () => {
        try {
            setIsLoading(true);
            setError("");

            const { data } = await axiosClient.get("/admin/users");
            setUsers(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(extractErrorMessage(err, "Failed to load admin user data."));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    const handleAdminAction = async (userId, actionType) => {
        try {
            setActionUserId(userId);
            setActionError("");

            if (actionType === "make-admin") {
                await axiosClient.put(`/admin/users/${userId}/make-admin`);
            }

            if (actionType === "remove-admin") {
                await axiosClient.put(`/admin/users/${userId}/remove-admin`);
            }

            if (actionType === "activate") {
                await axiosClient.put(`/admin/users/${userId}/activate`);
            }

            if (actionType === "deactivate") {
                await axiosClient.put(`/admin/users/${userId}/deactivate`);
            }

            await loadUsers();
        } catch (err) {
            setActionError(extractErrorMessage(err, "Admin action failed."));
        } finally {
            setActionUserId(null);
        }
    };

    const filteredUsers = useMemo(() => {
        return users.filter((user) => {
            const normalizedSearch = searchTerm.trim().toLowerCase();

            const matchesSearch =
                !normalizedSearch ||
                user.fullName?.toLowerCase().includes(normalizedSearch) ||
                user.email?.toLowerCase().includes(normalizedSearch) ||
                user.companyName?.toLowerCase().includes(normalizedSearch) ||
                user.jobTitle?.toLowerCase().includes(normalizedSearch);

            const matchesStatus =
                statusFilter === "ALL"
                    ? true
                    : statusFilter === "ACTIVE"
                        ? user.active === true
                        : user.active === false;

            return matchesSearch && matchesStatus;
        });
    }, [users, searchTerm, statusFilter]);

    const formatDateTime = (value) => {
        if (!value) {
            return "—";
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return value;
        }

        return date.toLocaleString();
    };

    const hasRole = (user, roleName) =>
        Array.isArray(user?.roles) && user.roles.includes(roleName);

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

    const sectionHeaderStyle = {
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

    const gridStyle = {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "16px",
        marginTop: "20px",
    };

    const cardStyle = {
        border: "1px solid #e5e7eb",
        borderRadius: "16px",
        padding: "18px",
        backgroundColor: "#f8fafc",
    };

    const cardTitleStyle = {
        margin: 0,
        fontSize: "15px",
        fontWeight: 700,
        color: "#111827",
    };

    const cardTextStyle = {
        margin: "8px 0 0",
        fontSize: "14px",
        color: "#6b7280",
        lineHeight: 1.6,
    };

    const toolbarStyle = {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "14px",
        marginTop: "20px",
        marginBottom: "20px",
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

    const usersListStyle = {
        listStyle: "none",
        padding: 0,
        margin: 0,
        display: "flex",
        flexDirection: "column",
        gap: "14px",
    };

    const userItemStyle = {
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

    const userInfoStyle = {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        flex: 1,
        minWidth: "240px",
    };

    const userNameStyle = {
        margin: 0,
        color: "#111827",
        fontSize: "17px",
        fontWeight: 800,
        letterSpacing: "-0.02em",
    };

    const userMetaStyle = {
        margin: 0,
        color: "#6b7280",
        fontSize: "14px",
        lineHeight: 1.6,
    };

    const chipsRowStyle = {
        display: "flex",
        flexWrap: "wrap",
        gap: "10px",
        marginTop: "2px",
    };

    const chipStyle = {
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
        minWidth: "220px",
    };

    const statusBadgeStyle = (isActive) => ({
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
        whiteSpace: "nowrap",
        backgroundColor: isActive ? "#ecfdf5" : "#fef2f2",
        color: isActive ? "#047857" : "#b91c1c",
        borderColor: isActive ? "#a7f3d0" : "#fecaca",
    });

    const roleBadgeStyle = (isAdmin) => ({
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
        whiteSpace: "nowrap",
        backgroundColor: isAdmin ? "#f5f3ff" : "#eff6ff",
        color: isAdmin ? "#6d28d9" : "#1d4ed8",
        borderColor: isAdmin ? "#ddd6fe" : "#bfdbfe",
    });

    const actionsWrapStyle = {
        display: "flex",
        flexWrap: "wrap",
        gap: "8px",
        justifyContent: "flex-end",
    };

    const neutralButtonStyle = {
        border: "1px solid #d1d5db",
        backgroundColor: "#ffffff",
        color: "#111827",
        padding: "9px 14px",
        borderRadius: "10px",
        fontSize: "13px",
        fontWeight: 700,
        cursor: "pointer",
    };

    const primaryButtonStyle = {
        border: "none",
        backgroundColor: "#111827",
        color: "#ffffff",
        padding: "9px 14px",
        borderRadius: "10px",
        fontSize: "13px",
        fontWeight: 700,
        cursor: "pointer",
        boxShadow: "0 8px 18px rgba(17, 24, 39, 0.16)",
    };

    const dangerButtonStyle = {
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
                    <p style={eyebrowStyle}>Admin Workspace</p>
                    <h1 style={titleStyle}>Administrative control center</h1>
                    <p style={subtitleStyle}>
                        Manage user access, role assignments, and account activity from one protected administrative workspace.
                    </p>
                </div>

                <div style={heroAsideStyle}>
                    <p style={heroAsideLabelStyle}>Total Users</p>
                    <p style={heroAsideValueStyle}>{users.length}</p>
                </div>
            </section>

            <section style={sectionStyle}>
                <h2 style={sectionTitleStyle}>Admin capabilities</h2>
                <p style={sectionSubtitleStyle}>
                    This area is restricted to administrators and now includes protected user management operations.
                </p>

                <div style={gridStyle}>
                    <div style={cardStyle}>
                        <h3 style={cardTitleStyle}>User Management</h3>
                        <p style={cardTextStyle}>
                            Review all users, inspect current roles, and control access at the account level.
                        </p>
                    </div>

                    <div style={cardStyle}>
                        <h3 style={cardTitleStyle}>Role Governance</h3>
                        <p style={cardTextStyle}>
                            Promote trusted users to admin role or remove elevated permissions when needed.
                        </p>
                    </div>

                    <div style={cardStyle}>
                        <h3 style={cardTitleStyle}>Access Control</h3>
                        <p style={cardTextStyle}>
                            Activate or deactivate accounts to manage who is allowed to log in and use the CRM.
                        </p>
                    </div>
                </div>
            </section>

            <section style={sectionStyle}>
                <div style={sectionHeaderStyle}>
                    <h2 style={sectionTitleStyle}>User directory</h2>
                    <p style={sectionSubtitleStyle}>
                        Search users, review status, and execute protected admin actions.
                    </p>
                </div>

                <div style={toolbarStyle}>
                    <input
                        type="text"
                        placeholder="Search by name, email, company or job title..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={inputStyle}
                    />

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        style={inputStyle}
                    >
                        <option value="ALL">All users</option>
                        <option value="ACTIVE">Active only</option>
                        <option value="INACTIVE">Inactive only</option>
                    </select>
                </div>

                {actionError ? <div style={{ ...errorBoxStyle, marginBottom: "16px" }}>{actionError}</div> : null}

                {isLoading ? (
                    <div style={messageBoxStyle}>Loading users...</div>
                ) : error ? (
                    <div style={errorBoxStyle}>{error}</div>
                ) : filteredUsers.length === 0 ? (
                    <div style={messageBoxStyle}>
                        No users match your current filters.
                    </div>
                ) : (
                    <ul style={usersListStyle}>
                        {filteredUsers.map((user) => {
                            const isAdmin = hasRole(user, "ROLE_ADMIN");
                            const isBusy = actionUserId === user.id;
                            const isCurrentUser = Number(currentUser?.id) === Number(user.id);

                            return (
                                <li key={user.id} style={userItemStyle}>
                                    <div style={userInfoStyle}>
                                        <h3 style={userNameStyle}>{user.fullName || "Unnamed user"}</h3>

                                        <p style={userMetaStyle}>{user.email || "No email available"}</p>

                                        <p style={userMetaStyle}>
                                            {user.companyName || "No company"}
                                            {user.jobTitle ? ` • ${user.jobTitle}` : ""}
                                        </p>

                                        <div style={chipsRowStyle}>
                                            <span style={chipStyle}>
                                                Created: {formatDateTime(user.createdAt)}
                                            </span>
                                            <span style={chipStyle}>
                                                Updated: {formatDateTime(user.updatedAt)}
                                            </span>
                                        </div>
                                    </div>

                                    <div style={rightSideStyle}>
                                        <span style={statusBadgeStyle(user.active)}>
                                            {user.active ? "Active" : "Inactive"}
                                        </span>

                                        <span style={roleBadgeStyle(isAdmin)}>
                                            {isAdmin ? "Admin" : "User"}
                                        </span>

                                        <div style={actionsWrapStyle}>
                                            {isAdmin ? (
                                                !isCurrentUser ? (
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => handleAdminAction(user.id, "remove-admin")}
                                                        style={{
                                                            ...neutralButtonStyle,
                                                            opacity: isBusy ? 0.7 : 1,
                                                            cursor: isBusy ? "not-allowed" : "pointer",
                                                        }}
                                                    >
                                                        {isBusy ? "Processing..." : "Remove Admin"}
                                                    </button>
                                                ) : null
                                            ) : (
                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={() => handleAdminAction(user.id, "make-admin")}
                                                    style={{
                                                        ...primaryButtonStyle,
                                                        opacity: isBusy ? 0.7 : 1,
                                                        cursor: isBusy ? "not-allowed" : "pointer",
                                                    }}
                                                >
                                                    {isBusy ? "Processing..." : "Make Admin"}
                                                </button>
                                            )}

                                            {user.active ? (
                                                !isCurrentUser ? (
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => handleAdminAction(user.id, "deactivate")}
                                                        style={{
                                                            ...dangerButtonStyle,
                                                            opacity: isBusy ? 0.7 : 1,
                                                            cursor: isBusy ? "not-allowed" : "pointer",
                                                        }}
                                                    >
                                                        {isBusy ? "Processing..." : "Deactivate"}
                                                    </button>
                                                ) : null
                                            ) : (
                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={() => handleAdminAction(user.id, "activate")}
                                                    style={{
                                                        ...primaryButtonStyle,
                                                        opacity: isBusy ? 0.7 : 1,
                                                        cursor: isBusy ? "not-allowed" : "pointer",
                                                    }}
                                                >
                                                    {isBusy ? "Processing..." : "Activate"}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>
        </div>
    );
}

export default AdminPage;