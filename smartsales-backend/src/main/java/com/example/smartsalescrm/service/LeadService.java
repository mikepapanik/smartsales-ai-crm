package com.example.smartsalescrm.service;

import com.example.smartsalescrm.dto.LeadRequest;
import com.example.smartsalescrm.dto.LeadResponse;
import com.example.smartsalescrm.entity.Lead;
import com.example.smartsalescrm.entity.LeadStatus;
import com.example.smartsalescrm.entity.User;
import com.example.smartsalescrm.exception.ResourceNotFoundException;
import com.example.smartsalescrm.repository.LeadRepository;
import com.example.smartsalescrm.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LeadService {

    private final LeadRepository leadRepository;
    private final UserRepository userRepository;

    public LeadService(LeadRepository leadRepository, UserRepository userRepository) {
        this.leadRepository = leadRepository;
        this.userRepository = userRepository;
    }

    public List<LeadResponse> getAll(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return leadRepository.findByOwnerIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public LeadResponse getById(Long id) {
        Lead lead = leadRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found"));

        return mapToResponse(lead);
    }

    public LeadResponse create(LeadRequest request, String email) {
        User owner = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Lead lead = new Lead();
        lead.setFullName(request.getFullName());
        lead.setEmail(request.getEmail());
        lead.setPhone(request.getPhone());
        lead.setCompany(request.getCompany());
        lead.setJobTitle(request.getJobTitle());
        lead.setSource(request.getSource());
        lead.setStatus(request.getStatus() == null ? LeadStatus.NEW : request.getStatus());
        lead.setNotes(request.getNotes());
        lead.setEstimatedValue(request.getEstimatedValue());
        lead.setLastContactDate(request.getLastContactDate());
        lead.setNextFollowUpDate(request.getNextFollowUpDate());
        lead.setOwner(owner);

        Lead savedLead = leadRepository.save(lead);
        return mapToResponse(savedLead);
    }

    public LeadResponse update(Long id, LeadRequest request) {
        Lead lead = leadRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found"));

        lead.setFullName(request.getFullName());
        lead.setEmail(request.getEmail());
        lead.setPhone(request.getPhone());
        lead.setCompany(request.getCompany());
        lead.setJobTitle(request.getJobTitle());
        lead.setSource(request.getSource());

        if (request.getStatus() != null) {
            lead.setStatus(request.getStatus());
        }

        lead.setNotes(request.getNotes());
        lead.setEstimatedValue(request.getEstimatedValue());
        lead.setLastContactDate(request.getLastContactDate());
        lead.setNextFollowUpDate(request.getNextFollowUpDate());

        Lead updatedLead = leadRepository.save(lead);
        return mapToResponse(updatedLead);
    }

    public void delete(Long id) {
        Lead lead = leadRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found"));

        leadRepository.delete(lead);
    }

    private LeadResponse mapToResponse(Lead lead) {
        return new LeadResponse(
                lead.getId(),
                lead.getFullName(),
                lead.getEmail(),
                lead.getPhone(),
                lead.getCompany(),
                lead.getJobTitle(),
                lead.getSource(),
                lead.getStatus() != null ? lead.getStatus().name() : null,
                lead.getNotes(),
                lead.getEstimatedValue(),
                lead.getLastContactDate() != null ? lead.getLastContactDate().toString() : null,
                lead.getNextFollowUpDate() != null ? lead.getNextFollowUpDate().toString() : null,
                lead.getOwner() != null ? lead.getOwner().getId() : null,
                lead.getOwner() != null ? lead.getOwner().getFullName() : null,
                lead.getCreatedAt() != null ? lead.getCreatedAt().toString() : null,
                lead.getUpdatedAt() != null ? lead.getUpdatedAt().toString() : null
        );
    }
}
