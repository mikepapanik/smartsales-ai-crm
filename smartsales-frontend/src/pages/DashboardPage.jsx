import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";

function DashboardPage() {
    const { user } = useAuth();

    const [stats, setStats] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboardStats = async () => {
            try {
                setIsLoading(true);
                setError("");

                const { data } = await axiosClient.get("/dashboard");
                setStats(data);
            } catch (err) {
                const backendMessage =
                    err.response?.data?.error ||
                    err.response?.data?.message ||
                    (typeof err.response?.data === "string" ? err.response.data : null) ||
                    "Failed to load dashboard data.";

                setError(backendMessage);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardStats();
    }, []);

    const pageStyle = {
        display: "flex",
        flexDirection: "column",
        gap: "24px",
    };

    const heroStyle = {
        background: "linear-gradient(135deg, #111827 0%, #1d4ed8 100%)",
        color: "#ffffff",
        borderRadius: "24px",
        padding: "32px",
        boxShadow: "0 18px 40px rgba(30, 64, 175, 0.20)",
        display: "flex",
        justifyContent: "space-between",
        gap: "24px",
        flexWrap: "wrap",
    };

    const heroTextStyle = {
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        maxWidth: "720px",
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
        color: "rgba(255,255,255,0.82)",
        maxWidth: "640px",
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

    const gridStyle = {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "18px",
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
    };

    const insightGridStyle = {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "16px",
    };

    const insightCardStyle = {
        border: "1px solid #e5e7eb",
        borderRadius: "16px",
        padding: "18px",
        background: "#f8fafc",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
    };

    const insightLabelStyle = {
        margin: 0,
        fontSize: "13px",
        fontWeight: 700,
        color: "#6b7280",
        textTransform: "uppercase",
        letterSpacing: "0.05em",
    };

    const insightValueStyle = {
        margin: 0,
        fontSize: "28px",
        fontWeight: 800,
        color: "#111827",
        letterSpacing: "-0.03em",
    };

    const insightTextStyle = {
        margin: 0,
        fontSize: "14px",
        color: "#4b5563",
        lineHeight: 1.6,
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
    };

    const userName = user?.fullName || "there";
    const companyLabel = user?.companyName || "your workspace";

    if (isLoading) {
        return (
            <div style={pageStyle}>
                <section style={heroStyle}>
                    <div style={heroTextStyle}>
                        <p style={eyebrowStyle}>SmartSales Overview</p>
                        <h1 style={titleStyle}>Welcome back, {userName}</h1>
                        <p style={subtitleStyle}>
                            We are preparing your latest sales metrics, pipeline health, and task progress.
                        </p>
                    </div>

                    <div style={heroAsideStyle}>
                        <p style={heroAsideLabelStyle}>Workspace</p>
                        <p style={heroAsideValueStyle}>{companyLabel}</p>
                    </div>
                </section>

                <div style={messageBoxStyle}>Loading your dashboard data...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={pageStyle}>
                <section style={heroStyle}>
                    <div style={heroTextStyle}>
                        <p style={eyebrowStyle}>SmartSales Overview</p>
                        <h1 style={titleStyle}>Welcome back, {userName}</h1>
                        <p style={subtitleStyle}>
                            Here is your sales workspace summary and current CRM performance.
                        </p>
                    </div>

                    <div style={heroAsideStyle}>
                        <p style={heroAsideLabelStyle}>Workspace</p>
                        <p style={heroAsideValueStyle}>{companyLabel}</p>
                    </div>
                </section>

                <div style={errorBoxStyle}>{error}</div>
            </div>
        );
    }

    return (
        <div style={pageStyle}>
            <section style={heroStyle}>
                <div style={heroTextStyle}>
                    <p style={eyebrowStyle}>SmartSales Overview</p>
                    <h1 style={titleStyle}>Welcome back, {userName}</h1>
                    <p style={subtitleStyle}>
                        Track your lead pipeline, follow-up momentum, and task execution from one central dashboard.
                    </p>
                </div>

                <div style={heroAsideStyle}>
                    <p style={heroAsideLabelStyle}>Workspace</p>
                    <p style={heroAsideValueStyle}>{companyLabel}</p>
                </div>
            </section>

            <section style={sectionStyle}>
                <div style={sectionHeaderStyle}>
                    <h2 style={sectionTitleStyle}>Performance snapshot</h2>
                    <p style={sectionSubtitleStyle}>
                        Your most important CRM metrics at a glance.
                    </p>
                </div>

                <div style={gridStyle}>
                    <StatCard title="Total Leads" value={stats?.totalLeads} accent="#2563eb" />
                    <StatCard title="Total Tasks" value={stats?.totalTasks} accent="#7c3aed" />
                    <StatCard title="Completed Tasks" value={stats?.completedTasks} accent="#059669" />
                    <StatCard title="Pending Tasks" value={stats?.pendingTasks} accent="#ea580c" />
                </div>
            </section>

            <section style={sectionStyle}>
                <div style={sectionHeaderStyle}>
                    <h2 style={sectionTitleStyle}>Pipeline insights</h2>
                    <p style={sectionSubtitleStyle}>
                        Quick signals from your current sales funnel.
                    </p>
                </div>

                <div style={insightGridStyle}>
                    <div style={insightCardStyle}>
                        <p style={insightLabelStyle}>New Leads</p>
                        <p style={insightValueStyle}>{stats?.newLeads ?? 0}</p>
                        <p style={insightTextStyle}>
                            Fresh opportunities that may need qualification and first contact.
                        </p>
                    </div>

                    <div style={insightCardStyle}>
                        <p style={insightLabelStyle}>Won Leads</p>
                        <p style={insightValueStyle}>{stats?.wonLeads ?? 0}</p>
                        <p style={insightTextStyle}>
                            Leads that successfully converted and moved to a successful outcome.
                        </p>
                    </div>

                    <div style={insightCardStyle}>
                        <p style={insightLabelStyle}>Lost Leads</p>
                        <p style={insightValueStyle}>{stats?.lostLeads ?? 0}</p>
                        <p style={insightTextStyle}>
                            Opportunities lost so you can review patterns and improve follow-up strategy.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default DashboardPage;