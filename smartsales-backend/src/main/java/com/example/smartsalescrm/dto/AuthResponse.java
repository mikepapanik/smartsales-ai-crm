package com.example.smartsalescrm.dto;

import com.example.smartsalescrm.entity.Role;

import java.util.HashSet;
import java.util.Set;

public class AuthResponse {

    private String token;
    private String type;
    private Long id;
    private String fullName;
    private String email;
    private String phone;
    private String companyName;
    private String jobTitle;
    private Boolean active;
    private Set<Role> roles = new HashSet<>();

    public AuthResponse() {
    }

    public AuthResponse(String token, String type, Long id, String fullName, String email,
                        String phone, String companyName, String jobTitle,
                        Boolean active, Set<Role> roles) {
        this.token = token;
        this.type = type;
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.companyName = companyName;
        this.jobTitle = jobTitle;
        this.active = active;
        this.roles = roles;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public void setJobTitle(String jobTitle) {
        this.jobTitle = jobTitle;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }

    public Set<Role> getRoles() {
        return roles;
    }

    public void setRoles(Set<Role> roles) {
        this.roles = roles;
    }
}
