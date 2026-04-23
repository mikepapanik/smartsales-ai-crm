import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axiosClient from "../api/axiosClient";

const INITIAL_EDIT_FORM = {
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

function LeadDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [lead, setLead] = useState(null);
    const [notes, setNotes] = useState([]);
    const [content, setContent] = useState("");
    const [summary, setSummary] = useState("");

    const [isEditingLead, setIsEditingLead] = useState(false);
    const [editForm, setEditForm] = useState(INITIAL_EDIT_FORM);

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmittingNote, setIsSubmittingNote] = useState(false);
    const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
    const [isDeletingLead, setIsDeletingLead] = useState(false);
    const [isUpdatingLead, setIsUpdatingLead] = useState(false);

    const [error, setError] = useState("");
    const [noteError, setNoteError] = useState("");
    const [summaryError, setSummaryError] = useState("");
    const [updateError, setUpdateError] = useState("");

    const extractErrorMessage = (err, fallbackMessage) =>
        err.response?.data?.error ||
        err.response?.data?.message ||
        (typeof err.response?.data === "string" ? err.response.data : null) ||
        fallbackMessage;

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

    const formatCurrency = (value) => {
        if (value === null || value === undefined || value === "") {
            return "—";
        }

        const numberValue = Number(value);

        if (Number.isNaN(numberValue)) {
            return value;
        }

        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 2,
        }).format(numberValue);
    };

    const formatDateTimeLocal = (value) => {
        if (!value) {
            return "";
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "";
        }

        const timezoneOffset = date.getTimezoneOffset() * 60000;
        return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
    };

    const getStatusBadgeStyle = (status) => {
        const normalizedStatus = String(status || "").toUpperCase();

        const baseStyle = {
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "8px 12px",
            borderRadius: "999px",
            fontSize: "12px",
            fontWeight: 700,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            border: "1px solid transparent",
            width: "fit-content",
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

        if (normalizedStatus === "PROPOSAL_SENT" || normalizedStatus === "NEGOTIATION") {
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

    const loadData = useCallback(async () => {
        try {
            setIsLoading(true);
            setError("");

            const [leadRes, notesRes] = await Promise.all([
                axiosClient.get(`/leads/${id}`),
                axiosClient.get(`/leads/${id}/notes`),
            ]);

            const leadData = leadRes.data;
            setLead(leadData);
            setNotes(Array.isArray(notesRes.data) ? notesRes.data : []);

            setEditForm({
                fullName: leadData?.fullName || "",
                email: leadData?.email || "",
                phone: leadData?.phone || "",
                company: leadData?.company || "",
                jobTitle: leadData?.jobTitle || "",
                source: leadData?.source || "",
                status: leadData?.status || "NEW",
                notes: leadData?.notes || "",
                estimatedValue:
                    leadData?.estimatedValue === null || leadData?.estimatedValue === undefined
                        ? ""
                        : String(leadData.estimatedValue),
                lastContactDate: formatDateTimeLocal(leadData?.lastContactDate),
                nextFollowUpDate: formatDateTimeLocal(leadData?.nextFollowUpDate),
            });
        } catch (err) {
            setError(extractErrorMessage(err, "Failed to load lead details."));
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleEditChange = (e) => {
        const { name, value } = e.target;

        setEditForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const startEditingLead = () => {
        if (!lead) {
            return;
        }

        setUpdateError("");
        setIsEditingLead(true);
    };

    const cancelEditingLead = () => {
        if (!lead) {
            setIsEditingLead(false);
            return;
        }

        setEditForm({
            fullName: lead?.fullName || "",
            email: lead?.email || "",
            phone: lead?.phone || "",
            company: lead?.company || "",
            jobTitle: lead?.jobTitle || "",
            source: lead?.source || "",
            status: lead?.status || "NEW",
            notes: lead?.notes || "",
            estimatedValue:
                lead?.estimatedValue === null || lead?.estimatedValue === undefined
                    ? ""
                    : String(lead.estimatedValue),
            lastContactDate: formatDateTimeLocal(lead?.lastContactDate),
            nextFollowUpDate: formatDateTimeLocal(lead?.nextFollowUpDate),
        });

        setUpdateError("");
        setIsEditingLead(false);
    };

    const handleUpdateLead = async (e) => {
        e.preventDefault();

        if (!editForm.fullName.trim()) {
            setUpdateError("Full name is required.");
            return;
        }

        if (!editForm.email.trim()) {
            setUpdateError("Email is required.");
            return;
        }

        try {
            setIsUpdatingLead(true);
            setUpdateError("");

            await axiosClient.put(`/leads/${id}`, {
                fullName: editForm.fullName.trim(),
                email: editForm.email.trim(),
                phone: editForm.phone.trim(),
                company: editForm.company.trim(),
                jobTitle: editForm.jobTitle.trim(),
                source: editForm.source.trim(),
                status: editForm.status,
                notes: editForm.notes.trim(),
                estimatedValue: editForm.estimatedValue.trim()
                    ? Number(editForm.estimatedValue)
                    : null,
                lastContactDate: editForm.lastContactDate || null,
                nextFollowUpDate: editForm.nextFollowUpDate || null,
            });

            setIsEditingLead(false);
            await loadData();
        } catch (err) {
            setUpdateError(extractErrorMessage(err, "Failed to update lead."));
        } finally {
            setIsUpdatingLead(false);
        }
    };

    const addNote = async (e) => {
        e.preventDefault();

        const trimmedContent = content.trim();

        if (!trimmedContent) {
            setNoteError("Note content cannot be empty.");
            return;
        }

        try {
            setIsSubmittingNote(true);
            setNoteError("");

            await axiosClient.post(`/leads/${id}/notes`, { content: trimmedContent });

            setContent("");
            await loadData();
        } catch (err) {
            setNoteError(extractErrorMessage(err, "Failed to save note."));
        } finally {
            setIsSubmittingNote(false);
        }
    };

    const getSummary = async () => {
        try {
            setIsGeneratingSummary(true);
            setSummaryError("");
            setSummary("");

            const { data } = await axiosClient.get(`/ai/lead-summary/${id}`);
            setSummary(data?.summary || "No summary was returned.");
        } catch (err) {
            setSummaryError(extractErrorMessage(err, "Failed to generate AI summary."));
        } finally {
            setIsGeneratingSummary(false);
        }
    };

    const handleDeleteLead = async () => {
        const confirmed = window.confirm("Are you sure you want to delete this lead?");
        if (!confirmed) {
            return;
        }

        try {
            setIsDeletingLead(true);
            setError("");
            await axiosClient.delete(`/leads/${id}`);
            navigate("/leads", { replace: true });
        } catch (err) {
            setError(extractErrorMessage(err, "Failed to delete lead."));
        } finally {
            setIsDeletingLead(false);
        }
    };

    const handleDeleteNote = async (noteId) => {
        const confirmed = window.confirm("Are you sure you want to delete this note?");
        if (!confirmed) {
            return;
        }

        try {
            setNoteError("");
            await axiosClient.delete(`/leads/${id}/notes/${noteId}`);
            await loadData();
        } catch (err) {
            setNoteError(extractErrorMessage(err, "Failed to delete note."));
        }
    };

    const pageStyle = {
        display: "flex",
        flexDirection: "column",
        gap: "24px",
    };

    const heroStyle = {
        background: "linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%)",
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
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: "16px",
        flexWrap: "wrap",
        marginBottom: "18px",
    };

    const sectionTitleWrapperStyle = {
        display: "flex",
        flexDirection: "column",
        gap: "6px",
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

    const detailsGridStyle = {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "16px",
    };

    const formGridStyle = {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "14px",
    };

    const fullWidthStyle = {
        gridColumn: "1 / -1",
    };

    const detailCardStyle = {
        padding: "18px",
        borderRadius: "16px",
        backgroundColor: "#f8fafc",
        border: "1px solid #e5e7eb",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
    };

    const detailLabelStyle = {
        margin: 0,
        fontSize: "12px",
        fontWeight: 700,
        color: "#6b7280",
        textTransform: "uppercase",
        letterSpacing: "0.05em",
    };

    const detailValueStyle = {
        margin: 0,
        fontSize: "16px",
        fontWeight: 700,
        color: "#111827",
        lineHeight: 1.5,
        wordBreak: "break-word",
    };

    const noteRichTextStyle = {
        margin: 0,
        fontSize: "15px",
        color: "#374151",
        lineHeight: 1.8,
        whiteSpace: "pre-wrap",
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

    const editTextareaStyle = {
        ...inputStyle,
        minHeight: "120px",
        resize: "vertical",
        fontFamily: "inherit",
    };

    const primaryButtonStyle = {
        border: "none",
        backgroundColor: "#111827",
        color: "#ffffff",
        padding: "11px 16px",
        borderRadius: "10px",
        fontSize: "14px",
        fontWeight: 700,
        cursor: "pointer",
        boxShadow: "0 8px 18px rgba(17, 24, 39, 0.16)",
    };

    const secondaryButtonStyle = {
        ...primaryButtonStyle,
        backgroundColor: isGeneratingSummary ? "#9ca3af" : "#2563eb",
        boxShadow: isGeneratingSummary ? "none" : "0 8px 18px rgba(37, 99, 235, 0.16)",
        cursor: isGeneratingSummary ? "not-allowed" : "pointer",
    };

    const neutralButtonStyle = {
        border: "1px solid #d1d5db",
        backgroundColor: "#ffffff",
        color: "#111827",
        padding: "11px 16px",
        borderRadius: "10px",
        fontSize: "14px",
        fontWeight: 700,
        cursor: "pointer",
    };

    const dangerButtonStyle = {
        border: "none",
        backgroundColor: isDeletingLead ? "#fca5a5" : "#dc2626",
        color: "#ffffff",
        padding: "11px 16px",
        borderRadius: "10px",
        fontSize: "14px",
        fontWeight: 700,
        cursor: isDeletingLead ? "not-allowed" : "pointer",
        boxShadow: isDeletingLead ? "none" : "0 8px 18px rgba(220, 38, 38, 0.16)",
    };

    const noteDeleteButtonStyle = {
        border: "none",
        backgroundColor: "#dc2626",
        color: "#ffffff",
        padding: "8px 12px",
        borderRadius: "8px",
        fontSize: "12px",
        fontWeight: 700,
        cursor: "pointer",
        boxShadow: "0 8px 18px rgba(220, 38, 38, 0.12)",
    };

    const formStyle = {
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        marginTop: "4px",
    };

    const textareaStyle = {
        width: "100%",
        minHeight: "130px",
        padding: "14px 16px",
        borderRadius: "12px",
        border: "1px solid #d1d5db",
        fontSize: "14px",
        fontFamily: "inherit",
        resize: "vertical",
        boxSizing: "border-box",
        backgroundColor: "#ffffff",
    };

    const notesListStyle = {
        listStyle: "none",
        padding: 0,
        margin: "20px 0 0",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
    };

    const noteItemStyle = {
        backgroundColor: "#f8fafc",
        border: "1px solid #e5e7eb",
        borderRadius: "16px",
        padding: "16px 18px",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
    };

    const noteMetaStyle = {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "12px",
        flexWrap: "wrap",
    };

    const noteAuthorStyle = {
        fontSize: "13px",
        fontWeight: 700,
        color: "#111827",
    };

    const noteDateStyle = {
        fontSize: "12px",
        color: "#6b7280",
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

    const summaryBoxStyle = {
        marginTop: "16px",
        padding: "18px",
        borderRadius: "16px",
        backgroundColor: "#eff6ff",
        border: "1px solid #bfdbfe",
        color: "#1e3a8a",
        lineHeight: 1.8,
        whiteSpace: "pre-wrap",
    };

    if (isLoading) {
        return (
            <div style={pageStyle}>
                <section style={heroStyle}>
                    <div style={heroTextStyle}>
                        <p style={eyebrowStyle}>Lead Intelligence</p>
                        <h1 style={titleStyle}>Loading lead details...</h1>
                        <p style={subtitleStyle}>
                            We are preparing the lead profile, recent notes, and AI insights for you.
                        </p>
                    </div>

                    <div style={heroAsideStyle}>
                        <p style={heroAsideLabelStyle}>Status</p>
                        <p style={heroAsideValueStyle}>Loading</p>
                    </div>
                </section>
            </div>
        );
    }

    if (error) {
        return (
            <div style={pageStyle}>
                <section style={heroStyle}>
                    <div style={heroTextStyle}>
                        <p style={eyebrowStyle}>Lead Intelligence</p>
                        <h1 style={titleStyle}>Lead details</h1>
                        <p style={subtitleStyle}>
                            Review contact details, timeline notes, and AI-generated context for this opportunity.
                        </p>
                    </div>

                    <div style={heroAsideStyle}>
                        <p style={heroAsideLabelStyle}>Status</p>
                        <p style={heroAsideValueStyle}>Unavailable</p>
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
                    <p style={eyebrowStyle}>Lead Intelligence</p>
                    <h1 style={titleStyle}>{lead?.fullName || "Lead"}</h1>
                    <p style={subtitleStyle}>
                        Track this lead’s status, context, value, follow-up cadence, and AI-generated summary from one place.
                    </p>
                </div>

                <div style={heroAsideStyle}>
                    <p style={heroAsideLabelStyle}>Current Status</p>
                    <div style={getStatusBadgeStyle(lead?.status)}>{lead?.status || "Unknown"}</div>
                </div>
            </section>

            <section style={sectionStyle}>
                <div style={sectionHeaderStyle}>
                    <div style={sectionTitleWrapperStyle}>
                        <h2 style={sectionTitleStyle}>Lead overview</h2>
                        <p style={sectionSubtitleStyle}>
                            Key business details and sales context for this contact.
                        </p>
                    </div>

                    <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                        {isEditingLead ? (
                            <>
                                <button
                                    type="submit"
                                    form="lead-edit-form"
                                    disabled={isUpdatingLead}
                                    style={{
                                        ...primaryButtonStyle,
                                        backgroundColor: isUpdatingLead ? "#9ca3af" : "#111827",
                                        boxShadow: isUpdatingLead ? "none" : "0 8px 18px rgba(17, 24, 39, 0.16)",
                                        cursor: isUpdatingLead ? "not-allowed" : "pointer",
                                    }}
                                >
                                    {isUpdatingLead ? "Saving..." : "Save Changes"}
                                </button>

                                <button
                                    type="button"
                                    onClick={cancelEditingLead}
                                    style={neutralButtonStyle}
                                >
                                    Cancel
                                </button>
                            </>
                        ) : (
                            <button
                                type="button"
                                onClick={startEditingLead}
                                style={neutralButtonStyle}
                            >
                                Edit Lead
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={handleDeleteLead}
                            disabled={isDeletingLead}
                            style={dangerButtonStyle}
                        >
                            {isDeletingLead ? "Deleting..." : "Delete Lead"}
                        </button>
                    </div>
                </div>

                {isEditingLead ? (
                    <form id="lead-edit-form" onSubmit={handleUpdateLead} style={formGridStyle}>
                        <input
                            name="fullName"
                            placeholder="Full Name"
                            value={editForm.fullName}
                            onChange={handleEditChange}
                            style={inputStyle}
                        />

                        <input
                            name="email"
                            type="email"
                            placeholder="Email"
                            value={editForm.email}
                            onChange={handleEditChange}
                            style={inputStyle}
                        />

                        <input
                            name="phone"
                            placeholder="Phone"
                            value={editForm.phone}
                            onChange={handleEditChange}
                            style={inputStyle}
                        />

                        <input
                            name="company"
                            placeholder="Company"
                            value={editForm.company}
                            onChange={handleEditChange}
                            style={inputStyle}
                        />

                        <input
                            name="jobTitle"
                            placeholder="Job Title"
                            value={editForm.jobTitle}
                            onChange={handleEditChange}
                            style={inputStyle}
                        />

                        <input
                            name="source"
                            placeholder="Source"
                            value={editForm.source}
                            onChange={handleEditChange}
                            style={inputStyle}
                        />

                        <select
                            name="status"
                            value={editForm.status}
                            onChange={handleEditChange}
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
                            value={editForm.estimatedValue}
                            onChange={handleEditChange}
                            style={inputStyle}
                        />

                        <input
                            name="lastContactDate"
                            type="datetime-local"
                            value={editForm.lastContactDate}
                            onChange={handleEditChange}
                            style={inputStyle}
                        />

                        <input
                            name="nextFollowUpDate"
                            type="datetime-local"
                            value={editForm.nextFollowUpDate}
                            onChange={handleEditChange}
                            style={inputStyle}
                        />

                        <textarea
                            name="notes"
                            placeholder="Internal Notes"
                            value={editForm.notes}
                            onChange={handleEditChange}
                            style={{ ...editTextareaStyle, ...fullWidthStyle }}
                        />

                        {updateError ? (
                            <div style={{ ...errorBoxStyle, ...fullWidthStyle }}>{updateError}</div>
                        ) : null}
                    </form>
                ) : (
                    <>
                        <div style={detailsGridStyle}>
                            <div style={detailCardStyle}>
                                <p style={detailLabelStyle}>Email</p>
                                <p style={detailValueStyle}>{lead?.email || "—"}</p>
                            </div>

                            <div style={detailCardStyle}>
                                <p style={detailLabelStyle}>Phone</p>
                                <p style={detailValueStyle}>{lead?.phone || "—"}</p>
                            </div>

                            <div style={detailCardStyle}>
                                <p style={detailLabelStyle}>Company</p>
                                <p style={detailValueStyle}>{lead?.company || "—"}</p>
                            </div>

                            <div style={detailCardStyle}>
                                <p style={detailLabelStyle}>Job Title</p>
                                <p style={detailValueStyle}>{lead?.jobTitle || "—"}</p>
                            </div>

                            <div style={detailCardStyle}>
                                <p style={detailLabelStyle}>Source</p>
                                <p style={detailValueStyle}>{lead?.source || "—"}</p>
                            </div>

                            <div style={detailCardStyle}>
                                <p style={detailLabelStyle}>Owner</p>
                                <p style={detailValueStyle}>{lead?.ownerName || "—"}</p>
                            </div>

                            <div style={detailCardStyle}>
                                <p style={detailLabelStyle}>Estimated Value</p>
                                <p style={detailValueStyle}>{formatCurrency(lead?.estimatedValue)}</p>
                            </div>

                            <div style={detailCardStyle}>
                                <p style={detailLabelStyle}>Last Contact</p>
                                <p style={detailValueStyle}>{formatDateTime(lead?.lastContactDate)}</p>
                            </div>

                            <div style={detailCardStyle}>
                                <p style={detailLabelStyle}>Next Follow-Up</p>
                                <p style={detailValueStyle}>{formatDateTime(lead?.nextFollowUpDate)}</p>
                            </div>

                            <div style={detailCardStyle}>
                                <p style={detailLabelStyle}>Created</p>
                                <p style={detailValueStyle}>{formatDateTime(lead?.createdAt)}</p>
                            </div>

                            <div style={detailCardStyle}>
                                <p style={detailLabelStyle}>Last Updated</p>
                                <p style={detailValueStyle}>{formatDateTime(lead?.updatedAt)}</p>
                            </div>
                        </div>

                        <div style={{ marginTop: "18px" }}>
                            <p style={detailLabelStyle}>Internal Notes</p>
                            <p style={noteRichTextStyle}>
                                {lead?.notes || "No lead notes available yet."}
                            </p>
                        </div>
                    </>
                )}
            </section>

            <section style={sectionStyle}>
                <div style={sectionHeaderStyle}>
                    <div style={sectionTitleWrapperStyle}>
                        <h2 style={sectionTitleStyle}>AI Summary</h2>
                        <p style={sectionSubtitleStyle}>
                            Generate a concise AI overview based on the lead profile and conversation history.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={getSummary}
                        disabled={isGeneratingSummary}
                        style={secondaryButtonStyle}
                    >
                        {isGeneratingSummary ? "Generating..." : "Generate AI Summary"}
                    </button>
                </div>

                {summaryError ? <div style={errorBoxStyle}>{summaryError}</div> : null}
                {summary ? <div style={summaryBoxStyle}>{summary}</div> : null}
                {!summary && !summaryError ? (
                    <div style={messageBoxStyle}>
                        Generate an AI summary to quickly understand the lead’s current state and recent notes.
                    </div>
                ) : null}
            </section>

            <section style={sectionStyle}>
                <div style={sectionHeaderStyle}>
                    <div style={sectionTitleWrapperStyle}>
                        <h2 style={sectionTitleStyle}>Lead Notes</h2>
                        <p style={sectionSubtitleStyle}>
                            Capture conversations, updates, decisions, and next steps for this lead.
                        </p>
                    </div>
                </div>

                <form onSubmit={addNote} style={formStyle}>
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Write a new note for this lead..."
                        style={textareaStyle}
                    />

                    {noteError ? <div style={errorBoxStyle}>{noteError}</div> : null}

                    <div>
                        <button
                            type="submit"
                            disabled={isSubmittingNote}
                            style={{
                                ...primaryButtonStyle,
                                backgroundColor: isSubmittingNote ? "#9ca3af" : "#111827",
                                boxShadow: isSubmittingNote ? "none" : "0 8px 18px rgba(17, 24, 39, 0.16)",
                                cursor: isSubmittingNote ? "not-allowed" : "pointer",
                            }}
                        >
                            {isSubmittingNote ? "Saving..." : "Save Note"}
                        </button>
                    </div>
                </form>

                {notes.length === 0 ? (
                    <div style={{ ...messageBoxStyle, marginTop: "20px" }}>
                        No notes have been added for this lead yet.
                    </div>
                ) : (
                    <ul style={notesListStyle}>
                        {notes.map((note) => (
                            <li key={note.id} style={noteItemStyle}>
                                <div style={noteMetaStyle}>
                                    <div>
                                        <span style={noteAuthorStyle}>
                                            {note.createdByName || "Team member"}
                                        </span>
                                        <span style={{ ...noteDateStyle, marginLeft: "10px" }}>
                                            {formatDateTime(note.updatedAt || note.createdAt)}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleDeleteNote(note.id)}
                                        style={noteDeleteButtonStyle}
                                    >
                                        Delete
                                    </button>
                                </div>

                                <p style={noteRichTextStyle}>{note.content}</p>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}

export default LeadDetailsPage;