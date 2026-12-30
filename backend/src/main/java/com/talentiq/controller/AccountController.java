package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.model.CandidateProfile;
import com.talentiq.model.Role;
import com.talentiq.model.User;
import com.talentiq.repository.UserRepository;
import com.talentiq.security.CustomUserDetails;
import com.talentiq.service.ActivityLogService;
import com.talentiq.service.CandidateService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/account")
@Tag(name = "Account", description = "Password change, notification settings, and data requests")
public class AccountController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final CandidateService candidateService;
    private final ActivityLogService activityLogService;

    public AccountController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            CandidateService candidateService,
            ActivityLogService activityLogService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.candidateService = candidateService;
        this.activityLogService = activityLogService;
    }

    @PostMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Map<String, String> body
    ) {
        User user = userDetails.getUser();
        String currentPassword = body.get("currentPassword");
        String newPassword = body.get("newPassword");
        String confirmPassword = body.get("confirmPassword");

        if (currentPassword == null || !passwordEncoder.matches(currentPassword, user.getPasswordHash())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }
        if (newPassword == null || newPassword.length() < 8) {
            throw new IllegalArgumentException("New password must be at least 8 characters");
        }
        if (!newPassword.equals(confirmPassword)) {
            throw new IllegalArgumentException("New password and confirmation do not match");
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);
        activityLogService.record(user.getId(), user.getRole().name(), "PASSWORD_CHANGED", "USER", user.getId(), "Password updated");
        return ResponseEntity.ok(ApiResponse.ok("Password updated successfully", null));
    }

    @GetMapping("/settings")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSettings(@AuthenticationPrincipal CustomUserDetails userDetails) {
        User user = userDetails.getUser();
        if (user.getRole() == Role.CANDIDATE) {
            CandidateProfile p = candidateService.getOrCreateProfile(user);
            return ResponseEntity.ok(ApiResponse.ok("Settings retrieved", Map.of(
                    "emailNotificationsEnabled", p.isEmailNotificationsEnabled(),
                    "applicationAlertsEnabled", p.isApplicationAlertsEnabled()
            )));
        }
        return ResponseEntity.ok(ApiResponse.ok("Settings retrieved", Map.of(
                "emailNotificationsEnabled", true,
                "applicationAlertsEnabled", true
        )));
    }

    @PutMapping("/settings")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateSettings(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Map<String, Boolean> body
    ) {
        User user = userDetails.getUser();
        boolean emailEnabled = Boolean.TRUE.equals(body.get("emailNotificationsEnabled"));
        boolean appAlerts = Boolean.TRUE.equals(body.get("applicationAlertsEnabled"));
        if (user.getRole() == Role.CANDIDATE) {
            candidateService.updateNotificationSettings(user, emailEnabled, appAlerts);
        }
        return ResponseEntity.ok(ApiResponse.ok("Settings updated", Map.of(
                "emailNotificationsEnabled", emailEnabled,
                "applicationAlertsEnabled", appAlerts
        )));
    }

    @PostMapping("/data-request")
    public ResponseEntity<ApiResponse<Void>> dataRequest(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Map<String, String> body
    ) {
        User user = userDetails.getUser();
        activityLogService.record(user.getId(), user.getRole().name(), "DATA_REQUEST", "USER", user.getId(),
                body.getOrDefault("type", "DATA_CORRECTION") + ": " + body.getOrDefault("details", ""));
        return ResponseEntity.ok(ApiResponse.ok("Your request has been logged for administrator review.", null));
    }
}
