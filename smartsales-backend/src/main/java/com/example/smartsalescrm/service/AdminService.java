package com.example.smartsalescrm.service;

import com.example.smartsalescrm.dto.AdminUserResponse;
import com.example.smartsalescrm.entity.Role;
import com.example.smartsalescrm.entity.User;
import com.example.smartsalescrm.exception.ResourceNotFoundException;
import com.example.smartsalescrm.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class AdminService {

    private final UserRepository userRepository;

    public AdminService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<AdminUserResponse> getAllUsers() {
        return userRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public AdminUserResponse makeAdmin(Long userId) {
        User user = findUser(userId);

        Set<Role> roles = new HashSet<>(user.getRoles());
        roles.add(Role.ROLE_USER);
        roles.add(Role.ROLE_ADMIN);
        user.setRoles(roles);

        User savedUser = userRepository.save(user);
        return mapToResponse(savedUser);
    }

    public AdminUserResponse removeAdmin(Long userId) {
        User user = findUser(userId);

        Set<Role> roles = new HashSet<>(user.getRoles());
        roles.remove(Role.ROLE_ADMIN);

        if (roles.isEmpty()) {
            roles.add(Role.ROLE_USER);
        }

        user.setRoles(roles);

        User savedUser = userRepository.save(user);
        return mapToResponse(savedUser);
    }

    public AdminUserResponse activateUser(Long userId) {
        User user = findUser(userId);
        user.setActive(true);

        User savedUser = userRepository.save(user);
        return mapToResponse(savedUser);
    }

    public AdminUserResponse deactivateUser(Long userId) {
        User user = findUser(userId);
        user.setActive(false);

        User savedUser = userRepository.save(user);
        return mapToResponse(savedUser);
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private AdminUserResponse mapToResponse(User user) {
        return new AdminUserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getCompanyName(),
                user.getJobTitle(),
                user.getActive(),
                user.getRoles(),
                user.getCreatedAt() != null ? user.getCreatedAt().toString() : null,
                user.getUpdatedAt() != null ? user.getUpdatedAt().toString() : null
        );
    }
}
