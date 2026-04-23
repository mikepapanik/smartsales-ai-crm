function StatCard({ title, value, accent = "#2563eb" }) {
    const cardStyle = {
        position: "relative",
        overflow: "hidden",
        background: "linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
        border: "1px solid #e5e7eb",
        borderRadius: "18px",
        padding: "20px 22px",
        minHeight: "120px",
        boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
    };

    const accentBarStyle = {
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "4px",
        backgroundColor: accent,
    };

    const titleStyle = {
        margin: 0,
        fontSize: "13px",
        fontWeight: 700,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        color: "#6b7280",
    };

    const valueStyle = {
        margin: "14px 0 0",
        fontSize: "34px",
        fontWeight: 800,
        color: "#111827",
        lineHeight: 1.1,
        letterSpacing: "-0.02em",
    };

    return (
        <div style={cardStyle}>
            <div style={accentBarStyle} />
            <h3 style={titleStyle}>{title}</h3>
            <p style={valueStyle}>{value ?? 0}</p>
        </div>
    );
}

export default StatCard;