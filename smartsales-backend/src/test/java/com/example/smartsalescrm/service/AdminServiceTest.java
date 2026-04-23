package com.example.smartsalescrm.service;

import com.example.smartsalescrm.dto.AdminUserResponse;
import com.example.smartsalescrm.entity.Role;
import com.example.smartsalescrm.entity.User;
import com.example.smartsalescrm.exception.ResourceNotFoundException;
import com.example.smartsalescrm.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private AdminService adminService;

    @Test
    void getAllUsers_shouldReturnMappedUsers() {
        User user = buildUser(
                1L,
                "Test User",
                "test@example.com",
                true,
                Set.of(Role.ROLE_USER)
        );

        when(userRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(user));

        List<AdminUserResponse> result = adminService.getAllUsers();

        assertEquals(1, result.size());
        assertEquals("Test User", result.get(0).getFullName());
        assertEquals("test@example.com", result.get(0).getEmail());
        assertTrue(result.get(0).getActive());
        verify(userRepository, times(1)).findAllByOrderByCreatedAtDesc();
    }

    @Test
    void makeAdmin_shouldAddAdminRole() {
        User user = buildUser(
                2L,
                "Normal User",
                "user@example.com",
                true,
                Set.of(Role.ROLE_USER)
        );

        when(userRepository.findById(2L)).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        AdminUserResponse result = adminService.makeAdmin(2L);

        assertTrue(result.getRoles().contains(Role.ROLE_ADMIN));
        assertTrue(result.getRoles().contains(Role.ROLE_USER));
        verify(userRepository, times(1)).findById(2L);
        verify(userRepository, times(1)).save(user);
    }

    @Test
    void removeAdmin_shouldRemoveAdminRoleButKeepUserRole() {
        User user = buildUser(
                3L,
                "Admin User",
                "admin@example.com",
                true,
                Set.of(Role.ROLE_USER, Role.ROLE_ADMIN)
        );

        when(userRepository.findById(3L)).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        AdminUserResponse result = adminService.removeAdmin(3L);

        assertFalse(result.getRoles().contains(Role.ROLE_ADMIN));
        assertTrue(result.getRoles().contains(Role.ROLE_USER));
        verify(userRepository, times(1)).findById(3L);
        verify(userRepository, times(1)).save(user);
    }

    @Test
    void activateUser_shouldSetActiveTrue() {
        User user = buildUser(
                4L,
                "Inactive User",
                "inactive@example.com",
                false,
                Set.of(Role.ROLE_USER)
        );

        when(userRepository.findById(4L)).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        AdminUserResponse result = adminService.activateUser(4L);

        assertTrue(result.getActive());
        verify(userRepository, times(1)).findById(4L);
        verify(userRepository, times(1)).save(user);
    }

    @Test
    void deactivateUser_shouldSetActiveFalse() {
        User user = buildUser(
                5L,
                "Active User",
                "active@example.com",
                true,
                Set.of(Role.ROLE_USER)
        );

        when(userRepository.findById(5L)).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        AdminUserResponse result = adminService.deactivateUser(5L);

        assertFalse(result.getActive());
        verify(userRepository, times(1)).findById(5L);
        verify(userRepository, times(1)).save(user);
    }

    @Test
    void makeAdmin_shouldThrowWhenUserNotFound() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> adminService.makeAdmin(99L)
        );

        assertEquals("User not found", exception.getMessage());
        verify(userRepository, times(1)).findById(99L);
        verify(userRepository, never()).save(any(User.class));
    }

    private User buildUser(Long id, String fullName, String email, Boolean active, Set<Role> roles) {
        User user = new User();

        try {
            Field idField = User.class.getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(user, id);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }

        user.setFullName(fullName);
        user.setEmail(email);
        user.setPassword("encodedPassword");
        user.setPhone("6900000000");
        user.setCompanyName("SmartSales");
        user.setJobTitle("Sales Manager");
        user.setActive(active);
        user.setRoles(new HashSet<>(roles));

        return user;
    }
}
