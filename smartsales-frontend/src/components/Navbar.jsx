import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    const isAdmin = user?.roles?.includes("ROLE_ADMIN");

    const navStyle = {
        position: "sticky",
        top: 0,
        zIndex: 1000,
        backdropFilter: "blur(14px)",
        background: "rgba(255, 255, 255, 0.92)",
        borderBottom: "1px solid #e5e7eb",
        boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
    };

    const navInnerStyle = {
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "14px 24px",
        display: "flex",
        alignItems: "center",
        gap: "18px",
        flexWrap: "wrap",
    };

    const brandStyle = {
        display: "flex",
        flexDirection: "column",
        textDecoration: "none",
        marginRight: "8px",
        minWidth: "fit-content",
    };

    const brandTitleStyle = {
        fontSize: "18px",
        fontWeight: 800,
        color: "#111827",
        letterSpacing: "-0.02em",
        lineHeight: 1.1,
    };

    const brandSubtitleStyle = {
        fontSize: "12px",
        color: "#6b7280",
        marginTop: "2px",
    };

    const linksWrapperStyle = {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        flexWrap: "wrap",
    };

    const getNavLinkStyle = ({ isActive }) => ({
        textDecoration: "none",
        color: isActive ? "#1d4ed8" : "#374151",
        fontWeight: isActive ? 700 : 600,
        padding: "10px 14px",
        borderRadius: "10px",
        background: isActive ? "#eff6ff" : "transparent",
        border: isActive ? "1px solid #bfdbfe" : "1px solid transparent",
        transition: "all 0.2s ease",
        fontSize: "14px",
    });

    const adminLinkStyle = ({ isActive }) => ({
        ...getNavLinkStyle({ isActive }),
        color: isActive ? "#7c3aed" : "#4b5563",
        background: isActive ? "#f5f3ff" : "#faf5ff",
        border: "1px solid #ddd6fe",
    });

    const rightSectionStyle = {
        marginLeft: "auto",
        display: "flex",
        alignItems: "center",
        gap: "12px",
        flexWrap: "wrap",
    };

    const profileCardStyle = {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "8px 12px",
        borderRadius: "12px",
        backgroundColor: "#f8fafc",
        border: "1px solid #e5e7eb",
    };

    const avatarStyle = {
        width: "36px",
        height: "36px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #111827 0%, #2563eb 100%)",
        color: "#ffffff",
        fontSize: "14px",
        fontWeight: 700,
        flexShrink: 0,
    };

    const profileTextStyle = {
        display: "flex",
        flexDirection: "column",
        minWidth: 0,
    };

    const userNameStyle = {
        fontSize: "14px",
        fontWeight: 700,
        color: "#111827",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        maxWidth: "180px",
    };

    const userMetaStyle = {
        fontSize: "12px",
        color: "#6b7280",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        maxWidth: "180px",
    };

    const actionLinkStyle = {
        textDecoration: "none",
        color: "#374151",
        fontWeight: 600,
        padding: "10px 14px",
        borderRadius: "10px",
        border: "1px solid #e5e7eb",
        backgroundColor: "#ffffff",
        fontSize: "14px",
    };

    const primaryActionLinkStyle = {
        ...actionLinkStyle,
        backgroundColor: "#111827",
        border: "1px solid #111827",
        color: "#ffffff",
    };

    const logoutButtonStyle = {
        border: "none",
        backgroundColor: "#111827",
        color: "#ffffff",
        padding: "10px 14px",
        borderRadius: "10px",
        fontSize: "14px",
        fontWeight: 700,
        cursor: "pointer",
        boxShadow: "0 8px 18px rgba(17, 24, 39, 0.16)",
    };

    const userDisplayName = user?.fullName || "User";
    const userSubtitle = isAdmin
        ? "Administrator"
        : user?.companyName || user?.email || "SmartSales member";

    const initials = userDisplayName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("");

    return (
        <header style={navStyle}>
            <nav style={navInnerStyle}>
                <Link to="/" style={brandStyle}>
                    <span style={brandTitleStyle}>SmartSales AI CRM</span>
                    <span style={brandSubtitleStyle}>Sales assistant workspace</span>
                </Link>

                <div style={linksWrapperStyle}>
                    <NavLink to="/" end style={getNavLinkStyle}>
                        Dashboard
                    </NavLink>
                    <NavLink to="/leads" style={getNavLinkStyle}>
                        Leads
                    </NavLink>
                    <NavLink to="/tasks" style={getNavLinkStyle}>
                        Tasks
                    </NavLink>

                    {isAdmin ? (
                        <NavLink to="/admin" style={adminLinkStyle}>
                            Admin
                        </NavLink>
                    ) : null}
                </div>

                {user ? (
                    <div style={rightSectionStyle}>
                        <div style={profileCardStyle}>
                            <div style={avatarStyle}>{initials || "U"}</div>
                            <div style={profileTextStyle}>
                                <span style={userNameStyle}>{userDisplayName}</span>
                                <span style={userMetaStyle}>{userSubtitle}</span>
                            </div>
                        </div>

                        <button type="button" onClick={handleLogout} style={logoutButtonStyle}>
                            Logout
                        </button>
                    </div>
                ) : (
                    <div style={rightSectionStyle}>
                        <Link to="/login" style={actionLinkStyle}>
                            Login
                        </Link>
                        <Link to="/register" style={primaryActionLinkStyle}>
                            Get Started
                        </Link>
                    </div>
                )}
            </nav>
        </header>
    );
}

export default Navbar;