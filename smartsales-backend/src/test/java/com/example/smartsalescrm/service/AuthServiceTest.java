package com.example.smartsalescrm.service;

import com.example.smartsalescrm.dto.AuthResponse;
import com.example.smartsalescrm.dto.LoginRequest;
import com.example.smartsalescrm.dto.RegisterRequest;
import com.example.smartsalescrm.entity.Role;
import com.example.smartsalescrm.entity.User;
import com.example.smartsalescrm.repository.UserRepository;
import com.example.smartsalescrm.security.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.lang.reflect.Field;
import java.util.HashSet;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @Mock
    private AuthenticationManager authenticationManager;

    @InjectMocks
    private AuthService authService;

    @Test
    void register_shouldCreateUserAndReturnAuthResponse() {
        RegisterRequest request = new RegisterRequest();
        request.setFullName("Michael Papanikolas");
        request.setEmail("michael@example.com");
        request.setPassword("secret123");
        request.setPhone("6900000000");
        request.setCompanyName("Deloitte");
        request.setJobTitle("Software Engineer");

        when(userRepository.existsByEmail("michael@example.com")).thenReturn(false);
        when(passwordEncoder.encode("secret123")).thenReturn("encoded-password");
        when(jwtService.generateToken("michael@example.com")).thenReturn("jwt-token");

        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            setUserId(user, 1L);
            return user;
        });

        AuthResponse response = authService.register(request);

        assertNotNull(response);
        assertEquals("jwt-token", response.getToken());
        assertEquals("Bearer", response.getType());
        assertEquals(1L, response.getId());
        assertEquals("Michael Papanikolas", response.getFullName());
        assertEquals("michael@example.com", response.getEmail());
        assertTrue(response.getActive());
        assertTrue(response.getRoles().contains(Role.ROLE_USER));

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());

        User savedUser = userCaptor.getValue();
        assertEquals("Michael Papanikolas", savedUser.getFullName());
        assertEquals("michael@example.com", savedUser.getEmail());
        assertEquals("encoded-password", savedUser.getPassword());
        assertEquals("6900000000", savedUser.getPhone());
        assertEquals("Deloitte", savedUser.getCompanyName());
        assertEquals("Software Engineer", savedUser.getJobTitle());
        assertTrue(savedUser.getActive());
        assertTrue(savedUser.getRoles().contains(Role.ROLE_USER));
    }

    @Test
    void register_shouldThrowWhenEmailAlreadyExists() {
        RegisterRequest request = new RegisterRequest();
        request.setEmail("existing@example.com");

        when(userRepository.existsByEmail("existing@example.com")).thenReturn(true);

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> authService.register(request)
        );

        assertEquals("Email is already in use", exception.getMessage());
        verify(userRepository, never()).save(any(User.class));
        verify(jwtService, never()).generateToken(anyString());
    }

    @Test
    void login_shouldAuthenticateAndReturnAuthResponse() {
        LoginRequest request = new LoginRequest();
        request.setEmail("nikos@example.com");
        request.setPassword("password123");

        User user = buildUser(
                2L,
                "Nikos Papadopoulos",
                "nikos@example.com",
                true,
                Set.of(Role.ROLE_USER)
        );

        when(userRepository.findByEmail("nikos@example.com")).thenReturn(Optional.of(user));
        when(jwtService.generateToken("nikos@example.com")).thenReturn("login-jwt-token");

        AuthResponse response = authService.login(request);

        assertNotNull(response);
        assertEquals("login-jwt-token", response.getToken());
        assertEquals("Nikos Papadopoulos", response.getFullName());
        assertEquals("nikos@example.com", response.getEmail());
        assertTrue(response.getActive());

        verify(authenticationManager, times(1)).authenticate(any(UsernamePasswordAuthenticationToken.class));
        verify(userRepository, times(1)).findByEmail("nikos@example.com");
        verify(jwtService, times(1)).generateToken("nikos@example.com");
    }

    @Test
    void login_shouldThrowWhenUserNotFound() {
        LoginRequest request = new LoginRequest();
        request.setEmail("missing@example.com");
        request.setPassword("password123");

        when(userRepository.findByEmail("missing@example.com")).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> authService.login(request)
        );

        assertEquals("User not found", exception.getMessage());
        verify(authenticationManager, times(1)).authenticate(any(UsernamePasswordAuthenticationToken.class));
        verify(jwtService, never()).generateToken(anyString());
    }

    @Test
    void login_shouldThrowWhenUserIsInactive() {
        LoginRequest request = new LoginRequest();
        request.setEmail("inactive@example.com");
        request.setPassword("password123");

        User user = buildUser(
                3L,
                "Inactive User",
                "inactive@example.com",
                false,
                Set.of(Role.ROLE_USER)
        );

        when(userRepository.findByEmail("inactive@example.com")).thenReturn(Optional.of(user));

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> authService.login(request)
        );

        assertEquals("User account is inactive", exception.getMessage());
        verify(authenticationManager, times(1)).authenticate(any(UsernamePasswordAuthenticationToken.class));
        verify(jwtService, never()).generateToken(anyString());
    }

    private User buildUser(Long id, String fullName, String email, Boolean active, Set<Role> roles) {
        User user = new User();
        setUserId(user, id);
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPassword("encoded-password");
        user.setPhone("6900000000");
        user.setCompanyName("SmartSales");
        user.setJobTitle("Sales Manager");
        user.setActive(active);
        user.setRoles(new HashSet<>(roles));
        return user;
    }

    private void setUserId(User user, Long id) {
        try {
            Field idField = User.class.getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(user, id);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}
