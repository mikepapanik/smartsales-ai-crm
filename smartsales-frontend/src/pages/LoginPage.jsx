import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../api/authApi";
import { useAuth } from "../context/AuthContext";

const INITIAL_FORM_STATE = {
    email: "",
    password: "",
};

function LoginPage() {
    const [form, setForm] = useState(INITIAL_FORM_STATE);
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    const from = location.state?.from?.pathname || "/";

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        if (error) {
            setError("");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.email.trim()) {
            setError("Email is required.");
            return;
        }

        if (!form.password.trim()) {
            setError("Password is required.");
            return;
        }

        try {
            setIsSubmitting(true);
            setError("");

            const data = await loginUser({
                email: form.email.trim(),
                password: form.password,
            });

            login(data);
            navigate(from, { replace: true });
        } catch (err) {
            setError(err.message || "Login failed. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const pageStyle = {
        minHeight: "calc(100vh - 96px)",
        display: "grid",
        gridTemplateColumns: "minmax(320px, 520px) minmax(320px, 520px)",
        justifyContent: "center",
        alignItems: "center",
        gap: "32px",
        padding: "32px 24px",
        background:
            "radial-gradient(circle at top left, rgba(37,99,235,0.12), transparent 28%), linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)",
    };

    const panelStyle = {
        backgroundColor: "#ffffff",
        border: "1px solid rgba(229, 231, 235, 0.9)",
        borderRadius: "24px",
        padding: "36px",
        boxShadow: "0 20px 45px rgba(15, 23, 42, 0.10)",
    };

    const marketingPanelStyle = {
        ...panelStyle,
        background: "linear-gradient(135deg, #111827 0%, #1d4ed8 100%)",
        color: "#ffffff",
        border: "1px solid rgba(255,255,255,0.08)",
        minHeight: "540px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
    };

    const eyebrowStyle = {
        margin: 0,
        fontSize: "12px",
        fontWeight: 800,
        letterSpacing: "0.10em",
        textTransform: "uppercase",
        color: "rgba(255,255,255,0.72)",
    };

    const marketingTitleStyle = {
        margin: "14px 0 0",
        fontSize: "42px",
        fontWeight: 800,
        lineHeight: 1.05,
        letterSpacing: "-0.04em",
    };

    const marketingTextStyle = {
        margin: "18px 0 0",
        fontSize: "15px",
        lineHeight: 1.8,
        color: "rgba(255,255,255,0.86)",
        maxWidth: "420px",
    };

    const featureGridStyle = {
        display: "grid",
        gap: "14px",
        marginTop: "26px",
    };

    const featureCardStyle = {
        borderRadius: "18px",
        padding: "16px 18px",
        background: "rgba(255,255,255,0.10)",
        border: "1px solid rgba(255,255,255,0.12)",
        backdropFilter: "blur(8px)",
    };

    const featureTitleStyle = {
        margin: 0,
        fontSize: "14px",
        fontWeight: 700,
        color: "#ffffff",
    };

    const featureTextStyle = {
        margin: "6px 0 0",
        fontSize: "13px",
        lineHeight: 1.7,
        color: "rgba(255,255,255,0.78)",
    };

    const cardHeaderStyle = {
        marginBottom: "28px",
    };

    const titleStyle = {
        margin: 0,
        fontSize: "32px",
        fontWeight: 800,
        color: "#111827",
        letterSpacing: "-0.03em",
    };

    const subtitleStyle = {
        margin: "10px 0 0",
        fontSize: "14px",
        color: "#6b7280",
        lineHeight: 1.7,
    };

    const formStyle = {
        display: "flex",
        flexDirection: "column",
        gap: "18px",
    };

    const fieldGroupStyle = {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
    };

    const labelStyle = {
        fontSize: "14px",
        fontWeight: 700,
        color: "#374151",
    };

    const inputStyle = {
        width: "100%",
        padding: "13px 14px",
        borderRadius: "12px",
        border: "1px solid #d1d5db",
        fontSize: "14px",
        boxSizing: "border-box",
        backgroundColor: "#ffffff",
    };

    const helperTextStyle = {
        margin: 0,
        fontSize: "12px",
        color: "#6b7280",
    };

    const errorStyle = {
        padding: "12px 14px",
        borderRadius: "12px",
        border: "1px solid #fecaca",
        backgroundColor: "#fef2f2",
        color: "#b91c1c",
        fontSize: "14px",
        lineHeight: 1.6,
    };

    const buttonStyle = {
        border: "none",
        background: isSubmitting ? "#9ca3af" : "linear-gradient(135deg, #111827 0%, #2563eb 100%)",
        color: "#ffffff",
        padding: "13px 16px",
        borderRadius: "12px",
        fontSize: "14px",
        fontWeight: 700,
        cursor: isSubmitting ? "not-allowed" : "pointer",
        marginTop: "6px",
        boxShadow: isSubmitting ? "none" : "0 14px 24px rgba(37, 99, 235, 0.18)",
    };

    const footerStyle = {
        marginTop: "22px",
        fontSize: "14px",
        color: "#6b7280",
        textAlign: "center",
    };

    const linkStyle = {
        color: "#2563eb",
        textDecoration: "none",
        fontWeight: 700,
    };

    return (
        <div style={pageStyle}>
            <section style={marketingPanelStyle}>
                <div>
                    <p style={eyebrowStyle}>SmartSales AI CRM</p>
                    <h2 style={marketingTitleStyle}>Close more deals with a smarter sales workflow.</h2>
                    <p style={marketingTextStyle}>
                        Manage leads, track follow-ups, organize tasks, and generate AI-powered summaries from one polished workspace built for real sales execution.
                    </p>

                    <div style={featureGridStyle}>
                        <div style={featureCardStyle}>
                            <p style={featureTitleStyle}>Lead intelligence</p>
                            <p style={featureTextStyle}>
                                Keep every opportunity organized with structured contact data, notes, and status tracking.
                            </p>
                        </div>

                        <div style={featureCardStyle}>
                            <p style={featureTitleStyle}>AI assistance</p>
                            <p style={featureTextStyle}>
                                Generate fast summaries and context so you always know the next move.
                            </p>
                        </div>

                        <div style={featureCardStyle}>
                            <p style={featureTitleStyle}>Execution focus</p>
                            <p style={featureTextStyle}>
                                Turn your pipeline into action with task tracking and follow-up discipline.
                            </p>
                        </div>
                    </div>
                </div>

                <p style={{ margin: 0, fontSize: "12px", color: "rgba(255,255,255,0.62)" }}>
                    Designed as a modern CRM workspace for sales teams and portfolio presentation.
                </p>
            </section>

            <section style={panelStyle}>
                <div style={cardHeaderStyle}>
                    <h1 style={titleStyle}>Welcome back</h1>
                    <p style={subtitleStyle}>
                        Sign in to access your SmartSales AI CRM dashboard, pipeline, and sales activity.
                    </p>
                </div>

                <form onSubmit={handleSubmit} style={formStyle}>
                    <div style={fieldGroupStyle}>
                        <label htmlFor="email" style={labelStyle}>
                            Work Email
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="Enter your email"
                            value={form.email}
                            onChange={handleChange}
                            style={inputStyle}
                            autoComplete="email"
                        />
                    </div>

                    <div style={fieldGroupStyle}>
                        <label htmlFor="password" style={labelStyle}>
                            Password
                        </label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            placeholder="Enter your password"
                            value={form.password}
                            onChange={handleChange}
                            style={inputStyle}
                            autoComplete="current-password"
                        />
                        <p style={helperTextStyle}>Use the credentials linked to your CRM workspace.</p>
                    </div>

                    {error ? <div style={errorStyle}>{error}</div> : null}

                    <button type="submit" disabled={isSubmitting} style={buttonStyle}>
                        {isSubmitting ? "Signing in..." : "Login"}
                    </button>
                </form>

                <div style={footerStyle}>
                    Don&apos;t have an account?{" "}
                    <Link to="/register" style={linkStyle}>
                        Create one
                    </Link>
                </div>
            </section>
        </div>
    );
}

export default LoginPage;