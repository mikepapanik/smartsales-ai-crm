package com.example.smartsalescrm.service;

import com.example.smartsalescrm.dto.TaskRequest;
import com.example.smartsalescrm.dto.TaskResponse;
import com.example.smartsalescrm.entity.Lead;
import com.example.smartsalescrm.entity.Task;
import com.example.smartsalescrm.entity.User;
import com.example.smartsalescrm.exception.ResourceNotFoundException;
import com.example.smartsalescrm.repository.LeadRepository;
import com.example.smartsalescrm.repository.TaskRepository;
import com.example.smartsalescrm.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final LeadRepository leadRepository;

    public TaskService(TaskRepository taskRepository,
                       UserRepository userRepository,
                       LeadRepository leadRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.leadRepository = leadRepository;
    }

    public List<TaskResponse> getAll(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return taskRepository.findByUserIdOrderByDueDateAsc(user.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public TaskResponse create(TaskRequest request, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Lead lead = null;
        if (request.getLeadId() != null) {
            lead = leadRepository.findById(request.getLeadId())
                    .orElseThrow(() -> new ResourceNotFoundException("Lead not found"));
        }

        Task task = new Task();
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setStatus(request.getStatus());
        task.setDueDate(LocalDateTime.parse(request.getDueDate()));
        task.setUser(user);
        task.setLead(lead);

        Task savedTask = taskRepository.save(task);
        return mapToResponse(savedTask);
    }

    public TaskResponse update(Long id, TaskRequest request) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        Lead lead = null;
        if (request.getLeadId() != null) {
            lead = leadRepository.findById(request.getLeadId())
                    .orElseThrow(() -> new ResourceNotFoundException("Lead not found"));
        }

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setStatus(request.getStatus());
        task.setDueDate(LocalDateTime.parse(request.getDueDate()));
        task.setLead(lead);

        Task updatedTask = taskRepository.save(task);
        return mapToResponse(updatedTask);
    }

    public void delete(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        taskRepository.delete(task);
    }

    private TaskResponse mapToResponse(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus() != null ? task.getStatus().name() : null,
                task.getDueDate() != null ? task.getDueDate().toString() : null,
                task.getCompletedAt() != null ? task.getCompletedAt().toString() : null,
                task.getUser() != null ? task.getUser().getId() : null,
                task.getUser() != null ? task.getUser().getFullName() : null,
                task.getLead() != null ? task.getLead().getId() : null,
                task.getLead() != null ? task.getLead().getFullName() : null,
                task.getCreatedAt() != null ? task.getCreatedAt().toString() : null,
                task.getUpdatedAt() != null ? task.getUpdatedAt().toString() : null
        );
    }
}