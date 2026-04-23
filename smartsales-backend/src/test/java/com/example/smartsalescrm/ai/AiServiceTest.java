package com.example.smartsalescrm.ai;

import com.example.smartsalescrm.entity.Lead;
import com.example.smartsalescrm.entity.LeadNote;
import com.example.smartsalescrm.entity.LeadStatus;
import com.example.smartsalescrm.exception.ResourceNotFoundException;
import com.example.smartsalescrm.repository.LeadNoteRepository;
import com.example.smartsalescrm.repository.LeadRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AiServiceTest {

    @Mock
    private LeadRepository leadRepository;

    @Mock
    private LeadNoteRepository leadNoteRepository;

    @InjectMocks
    private AiService aiService;

    @Test
    void summarizeLeadNotes_shouldReturnFallbackSummaryWhenNoNotesExist() {
        Lead lead = buildLead(
                1L,
                "Michael Papanikolas",
                "michael@example.com",
                "Deloitte",
                "Software Engineer",
                "LinkedIn",
                LeadStatus.NEW,
                "Initial internal note",
                new BigDecimal("12000"),
                LocalDateTime.now().minusDays(2),
                LocalDateTime.now().plusDays(3)
        );

        when(leadRepository.findById(1L)).thenReturn(Optional.of(lead));
        when(leadNoteRepository.findByLeadIdOrderByCreatedAtDesc(1L)).thenReturn(List.of());

        String result = aiService.summarizeLeadNotes(1L);

        assertNotNull(result);
        assertFalse(result.isBlank());
        assertTrue(result.contains("Michael Papanikolas"));
        assertTrue(result.contains("Recommended next action"));
        verify(leadRepository, times(1)).findById(1L);
        verify(leadNoteRepository, times(1)).findByLeadIdOrderByCreatedAtDesc(1L);
    }

    @Test
    void summarizeLeadNotes_shouldUseRecentNotesWhenNotesExist() {
        Lead lead = buildLead(
                2L,
                "Alex Lead",
                "alex@example.com",
                "Microsoft",
                "HR Manager",
                "Referral",
                LeadStatus.NEGOTIATION,
                "General CRM note",
                new BigDecimal("25000"),
                LocalDateTime.now().minusDays(1),
                LocalDateTime.now().plusDays(1)
        );

        LeadNote note1 = buildLeadNote("Asked for final pricing and implementation timeline");
        LeadNote note2 = buildLeadNote("Confirmed internal review with procurement this week");

        when(leadRepository.findById(2L)).thenReturn(Optional.of(lead));
        when(leadNoteRepository.findByLeadIdOrderByCreatedAtDesc(2L)).thenReturn(List.of(note1, note2));

        String result = aiService.summarizeLeadNotes(2L);

        assertNotNull(result);
        assertFalse(result.isBlank());
        assertTrue(result.contains("Alex Lead"));
        assertTrue(result.contains("Priority assessment"));
        assertTrue(result.contains("Recommended next action"));
        verify(leadRepository, times(1)).findById(2L);
        verify(leadNoteRepository, times(1)).findByLeadIdOrderByCreatedAtDesc(2L);
    }

    @Test
    void summarizeLeadNotes_shouldThrowWhenLeadNotFound() {
        when(leadRepository.findById(99L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> aiService.summarizeLeadNotes(99L)
        );

        assertEquals("Lead not found", exception.getMessage());
        verify(leadRepository, times(1)).findById(99L);
        verify(leadNoteRepository, never()).findByLeadIdOrderByCreatedAtDesc(anyLong());
    }

    private Lead buildLead(
            Long id,
            String fullName,
            String email,
            String company,
            String jobTitle,
            String source,
            LeadStatus status,
            String notes,
            BigDecimal estimatedValue,
            LocalDateTime lastContactDate,
            LocalDateTime nextFollowUpDate
    ) {
        Lead lead = new Lead();

        try {
            Field idField = Lead.class.getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(lead, id);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }

        lead.setFullName(fullName);
        lead.setEmail(email);
        lead.setCompany(company);
        lead.setJobTitle(jobTitle);
        lead.setSource(source);
        lead.setStatus(status);
        lead.setNotes(notes);
        lead.setEstimatedValue(estimatedValue);
        lead.setLastContactDate(lastContactDate);
        lead.setNextFollowUpDate(nextFollowUpDate);

        return lead;
    }

    private LeadNote buildLeadNote(String content) {
        LeadNote note = new LeadNote();
        note.setContent(content);
        return note;
    }
}
