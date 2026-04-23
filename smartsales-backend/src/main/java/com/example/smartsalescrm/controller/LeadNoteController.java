package com.example.smartsalescrm.controller;

import com.example.smartsalescrm.dto.LeadNoteRequest;
import com.example.smartsalescrm.dto.LeadNoteResponse;
import com.example.smartsalescrm.service.LeadNoteService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leads/{leadId}/notes")
public class LeadNoteController {

    private final LeadNoteService leadNoteService;

    public LeadNoteController(LeadNoteService leadNoteService) {
        this.leadNoteService = leadNoteService;
    }

    @GetMapping
    public ResponseEntity<List<LeadNoteResponse>> getAllByLead(@PathVariable Long leadId) {
        List<LeadNoteResponse> response = leadNoteService.getAllByLead(leadId);
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<LeadNoteResponse> create(@PathVariable Long leadId,
                                                   @Valid @RequestBody LeadNoteRequest request,
                                                   Authentication authentication) {
        LeadNoteResponse response = leadNoteService.create(leadId, request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{noteId}")
    public ResponseEntity<LeadNoteResponse> update(@PathVariable Long leadId,
                                                   @PathVariable Long noteId,
                                                   @Valid @RequestBody LeadNoteRequest request,
                                                   Authentication authentication) {
        LeadNoteResponse response = leadNoteService.update(leadId, noteId, request, authentication.getName());
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{noteId}")
    public ResponseEntity<Void> delete(@PathVariable Long noteId) {
        leadNoteService.delete(noteId);
        return ResponseEntity.noContent().build();
    }
}
