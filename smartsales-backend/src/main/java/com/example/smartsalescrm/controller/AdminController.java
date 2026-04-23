package com.example.smartsalescrm.controller;

import com.example.smartsalescrm.dto.AdminUserResponse;
import com.example.smartsalescrm.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/users")
    public ResponseEntity<List<AdminUserResponse>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @PutMapping("/users/{userId}/make-admin")
    public ResponseEntity<AdminUserResponse> makeAdmin(@PathVariable Long userId) {
        return ResponseEntity.ok(adminService.makeAdmin(userId));
    }

    @PutMapping("/users/{userId}/remove-admin")
    public ResponseEntity<AdminUserResponse> removeAdmin(@PathVariable Long userId) {
        return ResponseEntity.ok(adminService.removeAdmin(userId));
    }

    @PutMapping("/users/{userId}/activate")
    public ResponseEntity<AdminUserResponse> activateUser(@PathVariable Long userId) {
        return ResponseEntity.ok(adminService.activateUser(userId));
    }

    @PutMapping("/users/{userId}/deactivate")
    public ResponseEntity<AdminUserResponse> deactivateUser(@PathVariable Long userId) {
        return ResponseEntity.ok(adminService.deactivateUser(userId));
    }
}
