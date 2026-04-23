package com.example.smartsalescrm.service;

import com.example.smartsalescrm.dto.DashboardResponse;
import com.example.smartsalescrm.entity.LeadStatus;
import com.example.smartsalescrm.entity.TaskStatus;
import com.example.smartsalescrm.entity.User;
import com.example.smartsalescrm.exception.ResourceNotFoundException;
import com.example.smartsalescrm.repository.LeadRepository;
import com.example.smartsalescrm.repository.TaskRepository;
import com.example.smartsalescrm.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final LeadRepository leadRepository;
    private final TaskRepository taskRepository;

    public DashboardService(UserRepository userRepository,
                            LeadRepository leadRepository,
                            TaskRepository taskRepository) {
        this.userRepository = userRepository;
        this.leadRepository = leadRepository;
        this.taskRepository = taskRepository;
    }

    public DashboardResponse getDashboard(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        long totalLeads = leadRepository.countByOwnerId(user.getId());
        long totalTasks = taskRepository.countByUserId(user.getId());
        long completedTasks = taskRepository.countByUserIdAndStatus(user.getId(), TaskStatus.DONE);
        long pendingTasks = totalTasks - completedTasks;
        long wonLeads = leadRepository.countByOwnerIdAndStatus(user.getId(), LeadStatus.WON);
        long lostLeads = leadRepository.countByOwnerIdAndStatus(user.getId(), LeadStatus.LOST);
        long newLeads = leadRepository.countByOwnerIdAndStatus(user.getId(), LeadStatus.NEW);

        return new DashboardResponse(
                totalLeads,
                totalTasks,
                completedTasks,
                pendingTasks,
                wonLeads,
                lostLeads,
                newLeads
        );
    }
}
