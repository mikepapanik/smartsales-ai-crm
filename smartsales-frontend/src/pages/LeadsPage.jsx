import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";

const INITIAL_FORM_STATE = {
    fullName: "",
    email: "",
    phone: "",
    company: "",
    jobTitle: "",
    source: "",
    status: "NEW",
    notes: "",
    estimatedValue: "",
    lastContactDate: "",
    nextFollowUpDate: "",
};

const LEAD_STATUS_OPTIONS = [
    "NEW",
    "CONTACTED",
    "QUALIFIED",
    "PROPOSAL_SENT",
    "NEGOTIATION",
    "WON",
    "LOST",
];

const extractErrorMessage = (err, fallbackMessage) =>
    err.response?.data?.error ||
    err.response?.data?.message ||
    (typeof err.response?.data === "string" ? err.response.data : null) ||
    fallbackMessage;

function LeadsPage() {
    const [leads, setLeads] = useState([]);
    const [form, setForm] = useState(INITIAL_FORM_STATE);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [error, setError] = useState("");
    const [submitError, setSubmitError] = useState("");

    const loadLeads = useCallback(async () => {
        try {
            setIsLoading(true);
            setError("");

            const { data } = await axiosClient.get("/leads");
            setLeads(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(extractErrorMessage(err, "Failed to load leads."));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadLeads();
    }, [loadLeads]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.fullName.trim()) {
            setSubmitError("Full name is required.");
            return;
        }

        if (!form.email.trim()) {
            setSubmitError("Email is required.");
            return;
        }

        try {
            setIsSubmitting(true);
            setSubmitError("");

            await axiosClient.post("/leads", {
                fullName: form.fullName.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                company: form.company.trim(),
                jobTitle: form.jobTitle.trim(),
                source: form.source.trim(),
                status: form.status,
                notes: form.notes.trim(),
                estimatedValue: form.estimatedValue.trim() ? Number(form.estimatedValue) : null,
                lastContactDate: form.lastContactDate || null,
                nextFollowUpDate: form.nextFollowUpDate || null,
            });

            setForm(INITIAL_FORM_STATE);
            await loadLeads();
        } catch (err) {
            setSubmitError(extractErrorMessage(err, "Failed to create lead."));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteLead = async (leadId) => {
        const confirmed = window.confirm("Are you sure you want to delete this lead?");
        if (!confirmed) {
            return;
        }

        try {
            setError("");
            await axiosClient.delete(`/leads/${leadId}`);
            await loadLeads();
        } catch (err) {
            setError(extractErrorMessage(err, "Failed to delete lead."));
        }
    };

    const filteredLeads = useMemo(() => {
        return leads.filter((lead) => {
            const matchesStatus =
                statusFilter === "ALL" ? true : lead.status === statusFilter;

            const normalizedSearch = searchTerm.trim().toLowerCase();

            const matchesSearch =
                !normalizedSearch ||
                lead.fullName?.toLowerCase().includes(normalizedSearch) ||
                lead.email?.toLowerCase().includes(normalizedSearch) ||
                lead.company?.toLowerCase().includes(normalizedSearch) ||
                lead.jobTitle?.toLowerCase().includes(normalizedSearch) ||
                lead.ownerName?.toLowerCase().includes(normalizedSearch);

            return matchesStatus && matchesSearch;
        });
    }, [leads, searchTerm, statusFilter]);

    const formatCurrency = (value) => {
        if (value === null || value === undefined || value === "") {
            return "—";
        }

        const amount = Number(value);
        if (Number.isNaN(amount)) {
            return value;
        }

        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 2,
        }).format(amount);
    };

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

        if (normalizedStatus === "WON") {
            return {
                ...baseStyle,
                backgroundColor: "#ecfdf5",
                color: "#047857",
                borderColor: "#a7f3d0",
            };
        }

        if (normalizedStatus === "LOST") {
            return {
                ...baseStyle,
                backgroundColor: "#fef2f2",
                color: "#b91c1c",
                borderColor: "#fecaca",
            };
        }

        if (normalizedStatus === "NEGOTIATION" || normalizedStatus === "PROPOSAL_SENT") {
            return {
                ...baseStyle,
                backgroundColor: "#eff6ff",
                color: "#1d4ed8",
                borderColor: "#bfdbfe",
            };
        }

        if (normalizedStatus === "QUALIFIED" || normalizedStatus === "CONTACTED") {
            return {
                ...baseStyle,
                backgroundColor: "#f5f3ff",
                color: "#6d28d9",
                borderColor: "#ddd6fe",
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

    const toolbarStyle = {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "14px",
        marginTop: "20px",
        marginBottom: "20px",
    };

    const leadsListStyle = {
        listStyle: "none",
        padding: 0,
        margin: 0,
        display: "flex",
        flexDirection: "column",
        gap: "14px",
    };

    const leadItemStyle = {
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

    const leadInfoStyle = {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        flex: 1,
        minWidth: "240px",
    };

    const leadNameStyle = {
        color: "#111827",
        textDecoration: "none",
        fontSize: "17px",
        fontWeight: 800,
        letterSpacing: "-0.02em",
    };

    const leadMetaStyle = {
        margin: 0,
        color: "#6b7280",
        fontSize: "14px",
        lineHeight: 1.6,
    };

    const leadStatsStyle = {
        display: "flex",
        flexWrap: "wrap",
        gap: "10px",
        marginTop: "2px",
    };

    const leadStatChipStyle = {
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

    const ownerTextStyle = {
        margin: 0,
        fontSize: "13px",
        color: "#6b7280",
        textAlign: "right",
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
                    <p style={eyebrowStyle}>Lead Pipeline</p>
                    <h1 style={titleStyle}>Manage sales opportunities with confidence</h1>
                    <p style={subtitleStyle}>
                        Capture qualified prospects, track follow-ups, estimate deal value, and keep your pipeline organized in one place.
                    </p>
                </div>

                <div style={heroAsideStyle}>
                    <p style={heroAsideLabelStyle}>Lead Records</p>
                    <p style={heroAsideValueStyle}>{leads.length}</p>
                </div>
            </section>

            <section style={sectionStyle}>
                <div style={sectionHeaderStyle}>
                    <h2 style={sectionTitleStyle}>Create a new lead</h2>
                    <p style={sectionSubtitleStyle}>
                        Add a new contact with enough business context for your CRM and AI workflow.
                    </p>
                </div>

                <form onSubmit={handleSubmit} style={formGridStyle}>
                    <input
                        name="fullName"
                        placeholder="Full Name"
                        value={form.fullName}
                        onChange={handleChange}
                        style={inputStyle}
                    />

                    <input
                        name="email"
                        type="email"
                        placeholder="Email"
                        value={form.email}
                        onChange={handleChange}
                        style={inputStyle}
                    />

                    <input
                        name="phone"
                        placeholder="Phone"
                        value={form.phone}
                        onChange={handleChange}
                        style={inputStyle}
                    />

                    <input
                        name="company"
                        placeholder="Company"
                        value={form.company}
                        onChange={handleChange}
                        style={inputStyle}
                    />

                    <input
                        name="jobTitle"
                        placeholder="Job Title"
                        value={form.jobTitle}
                        onChange={handleChange}
                        style={inputStyle}
                    />

                    <input
                        name="source"
                        placeholder="Source"
                        value={form.source}
                        onChange={handleChange}
                        style={inputStyle}
                    />

                    <select
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                        style={inputStyle}
                    >
                        {LEAD_STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                                {status}
                            </option>
                        ))}
                    </select>

                    <input
                        name="estimatedValue"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Estimated Value"
                        value={form.estimatedValue}
                        onChange={handleChange}
                        style={inputStyle}
                    />

                    <input
                        name="lastContactDate"
                        type="datetime-local"
                        value={form.lastContactDate}
                        onChange={handleChange}
                        style={inputStyle}
                    />

                    <input
                        name="nextFollowUpDate"
                        type="datetime-local"
                        value={form.nextFollowUpDate}
                        onChange={handleChange}
                        style={inputStyle}
                    />

                    <textarea
                        name="notes"
                        placeholder="Internal Notes"
                        value={form.notes}
                        onChange={handleChange}
                        style={{ ...textareaStyle, ...fullWidthStyle }}
                    />

                    {submitError ? (
                        <div style={{ ...errorBoxStyle, ...fullWidthStyle }}>{submitError}</div>
                    ) : null}

                    <div style={fullWidthStyle}>
                        <button type="submit" disabled={isSubmitting} style={buttonStyle}>
                            {isSubmitting ? "Saving..." : "Add Lead"}
                        </button>
                    </div>
                </form>
            </section>

            <section style={sectionStyle}>
                <div style={sectionHeaderStyle}>
                    <h2 style={sectionTitleStyle}>Lead directory</h2>
                    <p style={sectionSubtitleStyle}>
                        Search and review active prospects, ownership, deal value, and follow-up timing.
                    </p>
                </div>

                <div style={toolbarStyle}>
                    <input
                        type="text"
                        placeholder="Search by name, email, company, owner..."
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
                        {LEAD_STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                                {status}
                            </option>
                        ))}
                    </select>
                </div>

                {isLoading ? (
                    <div style={messageBoxStyle}>Loading leads...</div>
                ) : error ? (
                    <div style={errorBoxStyle}>{error}</div>
                ) : filteredLeads.length === 0 ? (
                    <div style={messageBoxStyle}>
                        No leads match your current filters. Try a different search or add a new lead.
                    </div>
                ) : (
                    <ul style={leadsListStyle}>
                        {filteredLeads.map((lead) => (
                            <li key={lead.id} style={leadItemStyle}>
                                <div style={leadInfoStyle}>
                                    <Link to={`/leads/${lead.id}`} style={leadNameStyle}>
                                        {lead.fullName}
                                    </Link>

                                    <p style={leadMetaStyle}>
                                        {lead.email || "No email provided"}
                                        {lead.phone ? ` • ${lead.phone}` : ""}
                                    </p>

                                    <p style={leadMetaStyle}>
                                        {lead.company || "No company provided"}
                                        {lead.jobTitle ? ` • ${lead.jobTitle}` : ""}
                                    </p>

                                    <div style={leadStatsStyle}>
                                        <span style={leadStatChipStyle}>
                                            Value: {formatCurrency(lead.estimatedValue)}
                                        </span>
                                        <span style={leadStatChipStyle}>
                                            Next Follow-Up: {formatDateTime(lead.nextFollowUpDate)}
                                        </span>
                                    </div>
                                </div>

                                <div style={rightSideStyle}>
                                    <span style={getStatusBadgeStyle(lead.status)}>
                                        {lead.status || "UNKNOWN"}
                                    </span>

                                    <p style={ownerTextStyle}>
                                        Owner: {lead.ownerName || "—"}
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => handleDeleteLead(lead.id)}
                                        style={deleteButtonStyle}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}

export default LeadsPage;