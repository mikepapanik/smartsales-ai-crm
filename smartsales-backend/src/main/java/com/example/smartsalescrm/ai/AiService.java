package com.example.smartsalescrm.ai;

import com.example.smartsalescrm.entity.Lead;
import com.example.smartsalescrm.entity.LeadNote;
import com.example.smartsalescrm.exception.ResourceNotFoundException;
import com.example.smartsalescrm.repository.LeadNoteRepository;
import com.example.smartsalescrm.repository.LeadRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.StringJoiner;

@Service
public class AiService {

    private static final int MAX_SUMMARY_LENGTH = 900;
    private static final int MAX_NOTES_SECTION_LENGTH = 260;

    private final LeadRepository leadRepository;
    private final LeadNoteRepository leadNoteRepository;

    public AiService(LeadRepository leadRepository, LeadNoteRepository leadNoteRepository) {
        this.leadRepository = leadRepository;
        this.leadNoteRepository = leadNoteRepository;
    }

    public String summarizeLeadNotes(Long leadId) {
        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found"));

        List<LeadNote> notes = leadNoteRepository.findByLeadIdOrderByCreatedAtDesc(leadId);
        List<String> cleanedNotes = extractCleanNotes(notes);

        StringBuilder summary = new StringBuilder();

        summary.append(buildExecutiveOverview(lead)).append(" ");
        summary.append(buildCommercialContext(lead)).append(" ");
        summary.append(buildEngagementInsight(cleanedNotes, lead)).append(" ");
        summary.append(buildRiskAssessment(lead, cleanedNotes)).append(" ");
        summary.append(buildPriorityAssessment(lead, cleanedNotes)).append(" ");
        summary.append(buildRecommendedNextStep(lead, cleanedNotes));

        return truncateSummary(summary.toString());
    }

    private String buildExecutiveOverview(Lead lead) {
        String leadName = safeText(lead.getFullName(), "This lead");
        String status = humanizeStatus(lead.getStatus());

        StringBuilder text = new StringBuilder();
        text.append(leadName)
                .append(" is currently in the ")
                .append(status)
                .append(" stage");

        if (hasText(lead.getCompany())) {
            text.append(" and is linked to ").append(lead.getCompany().trim());
        }

        if (hasText(lead.getJobTitle())) {
            text.append(" for a ").append(lead.getJobTitle().trim()).append(" opportunity");
        }

        text.append(".");

        return text.toString();
    }

    private String buildCommercialContext(Lead lead) {
        List<String> parts = new ArrayList<>();

        if (hasText(lead.getSource())) {
            parts.add("The lead source is " + lead.getSource().trim());
        }

        if (lead.getEstimatedValue() != null) {
            parts.add("the estimated opportunity value is " + formatAmount(lead.getEstimatedValue()));
        }

        if (lead.getLastContactDate() != null) {
            parts.add("the CRM shows prior contact activity");
        }

        if (lead.getNextFollowUpDate() != null) {
            parts.add("a next follow-up has already been scheduled");
        }

        if (parts.isEmpty()) {
            return "Commercial context is still limited, which suggests that the record could benefit from additional qualification data.";
        }

        return capitalizeFirst(String.join(", ", parts)) + ".";
    }

    private String buildEngagementInsight(List<String> cleanedNotes, Lead lead) {
        if (!cleanedNotes.isEmpty()) {
            String condensedNotes = summarizeNotes(cleanedNotes);
            return "Recent engagement notes indicate that " + condensedNotes + ".";
        }

        if (hasText(lead.getNotes())) {
            String note = cleanAndTrim(lead.getNotes(), MAX_NOTES_SECTION_LENGTH);
            return "Internal notes suggest that " + lowercaseFirst(note) + ".";
        }

        return "There is currently no detailed interaction history recorded for this lead.";
    }

    private String buildRiskAssessment(Lead lead, List<String> cleanedNotes) {
        String status = normalizeStatus(lead.getStatus());

        if ("LOST".equals(status)) {
            return "The opportunity should be treated as closed-lost, so the main value now is capturing the reason for loss and preserving learnings for future qualification.";
        }

        if ("WON".equals(status)) {
            return "The opportunity appears to be successfully closed, so execution risk is now lower and focus should shift toward handoff, onboarding, or relationship expansion.";
        }

        if (cleanedNotes.isEmpty() && !hasText(lead.getNotes()) && ("NEW".equals(status) || "CONTACTED".equals(status))) {
            return "A key risk is the lack of documented conversation depth, which may reduce visibility into urgency, budget, and decision readiness.";
        }

        if ("PROPOSAL_SENT".equals(status) || "NEGOTIATION".equals(status)) {
            return "The main execution risk at this stage is deal stagnation caused by unanswered objections, unclear decision ownership, or delayed follow-up.";
        }

        if ("QUALIFIED".equals(status)) {
            return "The opportunity appears viable, but the main risk is losing momentum before commercial alignment or proposal progression.";
        }

        return "At this stage, the main risk is insufficient momentum if follow-up actions are not clearly defined and executed on time.";
    }

    private String buildPriorityAssessment(Lead lead, List<String> cleanedNotes) {
        String priority = determinePriority(lead, cleanedNotes);
        String rationale = switch (priority) {
            case "High" ->
                    "This lead should be treated as high priority because the record suggests an active or commercially meaningful opportunity that benefits from timely execution.";
            case "Medium" ->
                    "This lead appears to be medium priority and should remain active in the pipeline with structured follow-up and clearer qualification depth.";
            default ->
                    "This lead is currently lower priority relative to more advanced opportunities, although basic enrichment or early outreach may still be worthwhile.";
        };

        return "Priority assessment: " + priority + ". " + rationale;
    }

    private String buildRecommendedNextStep(Lead lead, List<String> cleanedNotes) {
        String status = normalizeStatus(lead.getStatus());

        String action = switch (status) {
            case "NEW" ->
                    "Initiate first outreach, confirm interest, and qualify the lead's business need, timeline, and decision context.";
            case "CONTACTED" ->
                    "Follow up on the initial contact and document the lead's response quality, current pain points, and meeting availability.";
            case "QUALIFIED" ->
                    "Deepen discovery, validate requirements, and position the most relevant commercial offer or solution path.";
            case "PROPOSAL_SENT" ->
                    "Re-engage around the proposal, address objections, and confirm the evaluation and decision timeline.";
            case "NEGOTIATION" ->
                    "Clarify blockers, align on final terms, and move the opportunity toward verbal commitment or close plan.";
            case "WON" ->
                    "Coordinate onboarding or internal handoff while identifying opportunities for expansion or long-term relationship growth.";
            case "LOST" ->
                    "Capture the loss reason clearly in the CRM and identify whether the contact should remain eligible for future re-engagement.";
            default -> !cleanedNotes.isEmpty()
                    ? "Review the latest notes and define the next concrete follow-up step with a clear owner and timing."
                    : "Add more qualification data and define a concrete next follow-up action in the CRM.";
        };

        return "Recommended next action: " + action;
    }

    private String determinePriority(Lead lead, List<String> cleanedNotes) {
        String status = normalizeStatus(lead.getStatus());
        BigDecimal estimatedValue = lead.getEstimatedValue();

        if ("NEGOTIATION".equals(status) || "PROPOSAL_SENT".equals(status)) {
            return "High";
        }

        if ("QUALIFIED".equals(status)) {
            return "High";
        }

        if (estimatedValue != null && estimatedValue.compareTo(new BigDecimal("10000")) >= 0) {
            return "High";
        }

        if ("CONTACTED".equals(status) || "NEW".equals(status)) {
            return cleanedNotes.isEmpty() ? "Medium" : "High";
        }

        if ("WON".equals(status) || "LOST".equals(status)) {
            return "Low";
        }

        return "Medium";
    }

    private String summarizeNotes(List<String> cleanedNotes) {
        StringJoiner joiner = new StringJoiner(" ");
        int count = 0;

        for (String note : cleanedNotes) {
            if (count == 2) {
                break;
            }

            String normalized = note.trim();
            if (!normalized.endsWith(".") && !normalized.endsWith("!") && !normalized.endsWith("?")) {
                normalized = normalized + ".";
            }

            joiner.add(lowercaseFirst(normalized));
            count++;
        }

        String result = joiner.toString().trim();

        if (result.length() > MAX_NOTES_SECTION_LENGTH) {
            result = result.substring(0, MAX_NOTES_SECTION_LENGTH).trim() + "...";
        }

        return result;
    }

    private List<String> extractCleanNotes(List<LeadNote> notes) {
        List<String> cleanedNotes = new ArrayList<>();

        for (LeadNote note : notes) {
            if (note == null || note.getContent() == null) {
                continue;
            }

            String content = note.getContent().trim();
            if (!content.isEmpty()) {
                cleanedNotes.add(content);
            }
        }

        return cleanedNotes;
    }

    private String formatAmount(BigDecimal amount) {
        return "$" + amount.stripTrailingZeros().toPlainString();
    }

    private String humanizeStatus(Object status) {
        if (status == null) {
            return "Unknown";
        }

        String raw = status.toString().toLowerCase(Locale.ROOT).replace("_", " ");
        String[] parts = raw.split(" ");
        StringBuilder result = new StringBuilder();

        for (String part : parts) {
            if (part.isBlank()) {
                continue;
            }

            if (!result.isEmpty()) {
                result.append(" ");
            }

            result.append(Character.toUpperCase(part.charAt(0)))
                    .append(part.substring(1));
        }

        return result.toString();
    }

    private String normalizeStatus(Object status) {
        return status == null ? "UNKNOWN" : status.toString().toUpperCase(Locale.ROOT);
    }

    private String safeText(String value, String fallback) {
        return hasText(value) ? value.trim() : fallback;
    }

    private String cleanAndTrim(String value, int maxLength) {
        if (!hasText(value)) {
            return "";
        }

        String normalized = value.trim();
        if (normalized.length() <= maxLength) {
            return normalized;
        }

        return normalized.substring(0, maxLength).trim() + "...";
    }

    private String truncateSummary(String summary) {
        if (summary == null) {
            return "";
        }

        String normalized = summary.trim();
        if (normalized.length() <= MAX_SUMMARY_LENGTH) {
            return normalized;
        }

        return normalized.substring(0, MAX_SUMMARY_LENGTH).trim() + "...";
    }

    private String capitalizeFirst(String text) {
        if (text == null || text.isBlank()) {
            return "";
        }

        return Character.toUpperCase(text.charAt(0)) + text.substring(1);
    }

    private String lowercaseFirst(String text) {
        if (text == null || text.isBlank()) {
            return "";
        }

        return Character.toLowerCase(text.charAt(0)) + text.substring(1);
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}