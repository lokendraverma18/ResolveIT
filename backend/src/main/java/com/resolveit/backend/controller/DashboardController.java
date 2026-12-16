package com.resolveit.backend.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class DashboardController {
    //debug
    @GetMapping("/employee/dashboard")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public Map<String, String> employeeDashboard() {

        System.out.println("========== EMPLOYEE DASHBOARD CALLED ==========");

        Map<String, String> response = Map.of(
                "dashboard", "Employee Dashboard",
                "message", "Welcome! You can create and track your tickets.",
                "role", "EMPLOYEE"
        );

        System.out.println("RESPONSE: " + response);

        return response;
    }
    // Employee Dashboard
    /*@GetMapping("/employee/dashboard")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public Map<String,String> employeeDashboard(){
        System.out.println("EMPLOYEE DASHBOARD METHOD CALLED");
        return Map.of(
                "dashboard", "Employee Dashboard",
                "message", "Welcome! You can create and track your tickets.",
                "role", "EMPLOYEE"
        );
    }*/

    // SUPPORT AGENT DASHBOARD
    @GetMapping("/agent/dashboard")
    @PreAuthorize("hasRole('SUPPORT_AGENT')")
    public Map<String,String>  agentDashboard(){

        return Map.of(
                "dashboard", "Support Agent Dashboard",
                "message", "Welcome! You can manage assigned tickets.",
                "role", "SUPPORT_AGENT"
        );
    }
    // ADMIN DASHBOARD
    @GetMapping("/admin/dashboard")
    @PreAuthorize(("hasRole('ADMIN')"))
    public Map<String,String> adminDashboard(){

        return Map.of(
                "dashboard", "Admin Dashboard",
                "message", "Welcome! You have administrative access.",
                "role", "ADMIN"
        );
    }
}
