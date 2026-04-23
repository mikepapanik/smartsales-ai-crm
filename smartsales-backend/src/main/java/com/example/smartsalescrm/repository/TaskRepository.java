package com.example.smartsalescrm.repository;

import com.example.smartsalescrm.entity.Task;
import com.example.smartsalescrm.entity.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByUserIdOrderByDueDateAsc(Long userId);

    long countByUserId(Long userId);

    long countByUserIdAndStatus(Long userId, TaskStatus status);

    List<Task> findByUserIdAndStatusOrderByDueDateAsc(Long userId, TaskStatus status);

    List<Task> findByUserIdAndDueDateBeforeOrderByDueDateAsc(Long userId, LocalDateTime dueDate);
}
