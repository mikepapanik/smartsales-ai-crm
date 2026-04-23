package com.example.smartsalescrm.service;

import com.example.smartsalescrm.dto.LeadNoteRequest;
import com.example.smartsalescrm.dto.LeadNoteResponse;
import com.example.smartsalescrm.entity.Lead;
import com.example.smartsalescrm.entity.LeadNote;
import com.example.smartsalescrm.entity.User;
import com.example.smartsalescrm.exception.ResourceNotFoundException;
import com.example.smartsalescrm.repository.LeadNoteRepository;
import com.example.smartsalescrm.repository.LeadRepository;
import com.example.smartsalescrm.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LeadNoteService {

    private final LeadNoteRepository leadNoteRepository;
    private final LeadRepository leadRepository;
    private final UserRepository userRepository;

    public LeadNoteService(LeadNoteRepository leadNoteRepository,
                           LeadRepository leadRepository,
                           UserRepository userRepository) {
        this.leadNoteRepository = leadNoteRepository;
        this.leadRepository = leadRepository;
        this.userRepository = userRepository;
    }

    public List<LeadNoteResponse> getAllByLead(Long leadId) {
        if (!leadRepository.existsById(leadId)) {
            throw new ResourceNotFoundException("Lead not found");
        }

        return leadNoteRepository.findByLeadIdOrderByCreatedAtDesc(leadId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public LeadNoteResponse create(Long leadId, LeadNoteRequest request, String email) {
        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found"));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        LeadNote note = new LeadNote();
        note.setContent(request.getContent());
        note.setLead(lead);
        note.setCreatedBy(user);

        LeadNote savedNote = leadNoteRepository.save(note);
        return mapToResponse(savedNote);
    }

    public LeadNoteResponse update(Long leadId, Long noteId, LeadNoteRequest request, String email) {
        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found"));

        userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        LeadNote note = leadNoteRepository.findById(noteId)
                .orElseThrow(() -> new ResourceNotFoundException("Lead note not found"));

        if (note.getLead() == null || !note.getLead().getId().equals(lead.getId())) {
            throw new ResourceNotFoundException("Lead note not found for this lead");
        }

        note.setContent(request.getContent());

        LeadNote updatedNote = leadNoteRepository.save(note);
        return mapToResponse(updatedNote);
    }

    public void delete(Long id) {
        LeadNote note = leadNoteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lead note not found"));

        leadNoteRepository.delete(note);
    }

    private LeadNoteResponse mapToResponse(LeadNote note) {
        return new LeadNoteResponse(
                note.getId(),
                note.getContent(),
                note.getLead().getId(),
                note.getCreatedBy().getId(),
                note.getCreatedBy().getFullName(),
                note.getCreatedAt() != null ? note.getCreatedAt().toString() : null,
                note.getUpdatedAt() != null ? note.getUpdatedAt().toString() : null
        );
    }
}
