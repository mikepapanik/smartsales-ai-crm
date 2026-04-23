package com.example.smartsalescrm.repository;

import com.example.smartsalescrm.entity.Lead;
import com.example.smartsalescrm.entity.LeadStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LeadRepository extends JpaRepository<Lead, Long> {

    List<Lead> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    long countByOwnerId(Long ownerId);

    long countByOwnerIdAndStatus(Long ownerId, LeadStatus status);

    boolean existsByEmail(String email);
}
