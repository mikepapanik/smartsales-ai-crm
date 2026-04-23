import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../api/authApi";
import { useAuth } from "../context/AuthContext";

const INITIAL_FORM_STATE = {
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    companyName: "",
    jobTitle: "",
};

function RegisterPage() {
    const [form, setForm] = useState(INITIAL_FORM_STATE);
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const navigate = useNavigate();
    const { login } = useAuth();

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

        if (!form.fullName.trim()) {
            setError("Full name is required.");
            return;
        }

        if (!form.email.trim()) {
            setError("Email is required.");
            return;
        }

        if (!form.password.trim()) {
            setError("Password is required.");
            return;
        }

        if (form.password.trim().length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        if (!form.confirmPassword.trim()) {
            setError("Please confirm your password.");
            return;
        }

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setIsSubmitting(true);
            setError("");

            const data = await registerUser({
                fullName: form.fullName.trim(),
                email: form.email.trim(),
                password: form.password,
                phone: form.phone.trim(),
                companyName: form.companyName.trim(),
                jobTitle: form.jobTitle.trim(),
            });

            login(data);
            navigate("/", { replace: true });
        } catch (err) {
            setError(err.message || "Registration failed. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const pageStyle = {
        minHeight: "calc(100vh - 96px)",
        display: "grid",
        gridTemplateColumns: "minmax(320px, 560px) minmax(320px, 520px)",
        justifyContent: "center",
        alignItems: "center",
        gap: "32px",
        padding: "32px 24px",
        background:
            "radial-gradient(circle at top right, rgba(37,99,235,0.14), transparent 28%), linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)",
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
        minHeight: "640px",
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
        maxWidth: "440px",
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

    const formGridStyle = {
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        gap: "16px",
    };

    const fullWidthStyle = {
        gridColumn: "1 / -1",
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
                    <h2 style={marketingTitleStyle}>Build a smarter sales pipeline from day one.</h2>
                    <p style={marketingTextStyle}>
                        Create your workspace, organize lead data professionally, and use AI-powered context to keep your sales process focused, structured, and scalable.
                    </p>

                    <div style={featureGridStyle}>
                        <div style={featureCardStyle}>
                            <p style={featureTitleStyle}>Professional onboarding</p>
                            <p style={featureTextStyle}>
                                Register with the business details that make your CRM workspace feel real and production-ready.
                            </p>
                        </div>

                        <div style={featureCardStyle}>
                            <p style={featureTitleStyle}>Lead-centric workflow</p>
                            <p style={featureTextStyle}>
                                Track contact information, company context, follow-ups, notes, and sales progress in one flow.
                            </p>
                        </div>

                        <div style={featureCardStyle}>
                            <p style={featureTitleStyle}>AI-ready structure</p>
                            <p style={featureTextStyle}>
                                Your account and lead data are organized to support summaries, next actions, and sales assistance.
                            </p>
                        </div>
                    </div>
                </div>

                <p style={{ margin: 0, fontSize: "12px", color: "rgba(255,255,255,0.62)" }}>
                    Designed as a polished CRM portfolio product with real business structure.
                </p>
            </section>

            <section style={panelStyle}>
                <div style={cardHeaderStyle}>
                    <h1 style={titleStyle}>Create your account</h1>
                    <p style={subtitleStyle}>
                        Set up your SmartSales AI CRM workspace with your core professional details.
                    </p>
                </div>

                <form onSubmit={handleSubmit} style={formStyle}>
                    <div style={formGridStyle}>
                        <div style={{ ...fieldGroupStyle, ...fullWidthStyle }}>
                            <label htmlFor="fullName" style={labelStyle}>
                                Full Name
                            </label>
                            <input
                                id="fullName"
                                name="fullName"
                                type="text"
                                placeholder="Enter your full name"
                                value={form.fullName}
                                onChange={handleChange}
                                style={inputStyle}
                                autoComplete="name"
                            />
                        </div>

                        <div style={{ ...fieldGroupStyle, ...fullWidthStyle }}>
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
                            <label htmlFor="phone" style={labelStyle}>
                                Phone
                            </label>
                            <input
                                id="phone"
                                name="phone"
                                type="text"
                                placeholder="Optional phone number"
                                value={form.phone}
                                onChange={handleChange}
                                style={inputStyle}
                                autoComplete="tel"
                            />
                        </div>

                        <div style={fieldGroupStyle}>
                            <label htmlFor="jobTitle" style={labelStyle}>
                                Job Title
                            </label>
                            <input
                                id="jobTitle"
                                name="jobTitle"
                                type="text"
                                placeholder="Optional job title"
                                value={form.jobTitle}
                                onChange={handleChange}
                                style={inputStyle}
                                autoComplete="organization-title"
                            />
                        </div>

                        <div style={{ ...fieldGroupStyle, ...fullWidthStyle }}>
                            <label htmlFor="companyName" style={labelStyle}>
                                Company Name
                            </label>
                            <input
                                id="companyName"
                                name="companyName"
                                type="text"
                                placeholder="Optional company name"
                                value={form.companyName}
                                onChange={handleChange}
                                style={inputStyle}
                                autoComplete="organization"
                            />
                        </div>

                        <div style={{ ...fieldGroupStyle, ...fullWidthStyle }}>
                            <label htmlFor="password" style={labelStyle}>
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="Create a password"
                                value={form.password}
                                onChange={handleChange}
                                style={inputStyle}
                                autoComplete="new-password"
                            />
                            <p style={helperTextStyle}>Use at least 6 characters.</p>
                        </div>

                        <div style={{ ...fieldGroupStyle, ...fullWidthStyle }}>
                            <label htmlFor="confirmPassword" style={labelStyle}>
                                Confirm Password
                            </label>
                            <input
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                placeholder="Confirm your password"
                                value={form.confirmPassword}
                                onChange={handleChange}
                                style={inputStyle}
                                autoComplete="new-password"
                            />
                        </div>
                    </div>

                    {error ? <div style={errorStyle}>{error}</div> : null}

                    <button type="submit" disabled={isSubmitting} style={buttonStyle}>
                        {isSubmitting ? "Creating account..." : "Create account"}
                    </button>
                </form>

                <div style={footerStyle}>
                    Already have an account?{" "}
                    <Link to="/login" style={linkStyle}>
                        Sign in
                    </Link>
                </div>
            </section>
        </div>
    );
}

export default RegisterPage;