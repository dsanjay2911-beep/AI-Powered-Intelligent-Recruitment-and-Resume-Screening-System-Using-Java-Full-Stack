package com.talentiq.service;

import com.talentiq.dto.AuthResponse;
import com.talentiq.dto.ForgotPasswordRequest;
import com.talentiq.dto.LoginRequest;
import com.talentiq.dto.RegisterRequest;
import com.talentiq.dto.ResetPasswordRequest;
import com.talentiq.dto.UserSummaryResponse;
import com.talentiq.exception.ConflictException;
import com.talentiq.model.AccountStatus;
import com.talentiq.model.CandidateProfile;
import com.talentiq.model.PasswordResetToken;
import com.talentiq.model.Role;
import com.talentiq.model.User;
import com.talentiq.repository.CandidateProfileRepository;
import com.talentiq.repository.PasswordResetTokenRepository;
import com.talentiq.repository.UserRepository;
import com.talentiq.security.CustomUserDetails;
import com.talentiq.security.JwtService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final NotificationService notificationService;
    private final EmailService emailService;

    @Value("${talentiq.password-reset.expiration-ms:3600000}")
    private long resetExpirationMs;

    @Value("${talentiq.app.environment:development}")
    private String environment;

    public AuthService(
            UserRepository userRepository,
            CandidateProfileRepository candidateProfileRepository,
            PasswordResetTokenRepository passwordResetTokenRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            NotificationService notificationService,
            EmailService emailService
    ) {
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.notificationService = notificationService;
        this.emailService = emailService;
    }

    public AuthResponse registerCandidate(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        EmailService.validateRealEmail(normalizedEmail);
        if (!request.password().equals(request.confirmPassword())) {
            throw new IllegalArgumentException("Password and confirm password do not match");
        }
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists");
        }

        Instant now = Instant.now();
        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setMobile(request.mobile().trim());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        // Public registration always assigns CANDIDATE role server-side.
        user.setRole(Role.CANDIDATE);
        user.setStatus(AccountStatus.ACTIVE);
        user.setCreatedAt(now);
        user.setUpdatedAt(now);

        User savedUser = userRepository.save(user);

        try {
            CandidateProfile profile = new CandidateProfile();
            profile.setUserId(savedUser.getId());
            profile.setFullName(savedUser.getFullName());
            profile.setEmail(savedUser.getEmail());
            profile.setMobile(savedUser.getMobile());
            profile.setCreatedAt(now);
            profile.setUpdatedAt(now);
            candidateProfileRepository.save(profile);
        } catch (Exception ex) {
            // Avoid partially created candidate account if profile creation fails.
            userRepository.deleteById(savedUser.getId());
            throw ex;
        }

        String token = jwtService.generateToken(savedUser);
        notificationService.create(
                savedUser.getId(),
                "WELCOME",
                "Welcome to TalentIQ AI!",
                "Hi " + savedUser.getFullName() + ", welcome to TalentIQ AI! Your candidate account is active. Upload your resume to get AI skill insights, job matches, and email updates for every application.",
                "USER",
                savedUser.getId()
        );
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), UserSummaryResponse.from(savedUser));
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.password())
        );

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        User user = userDetails.getUser();

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), UserSummaryResponse.from(user));
    }

    public UserSummaryResponse getCurrentUser(CustomUserDetails userDetails) {
        return UserSummaryResponse.from(userDetails.getUser());
    }

    public void requestPasswordReset(ForgotPasswordRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        Optional<User> optionalUser = userRepository.findByEmailIgnoreCase(normalizedEmail);

        // Always return generic response from controller to avoid account enumeration.
        if (optionalUser.isEmpty() || optionalUser.get().getStatus() != AccountStatus.ACTIVE) {
            return;
        }

        User user = optionalUser.get();
        byte[] randomBytes = new byte[32];
        SECURE_RANDOM.nextBytes(randomBytes);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);

        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setUserId(user.getId());
        resetToken.setTokenHash(sha256(rawToken));
        resetToken.setCreatedAt(Instant.now());
        resetToken.setExpiresAt(Instant.now().plusMillis(resetExpirationMs));
        resetToken.setUsed(false);
        passwordResetTokenRepository.save(resetToken);

        emailService.sendNotificationEmail(
                user.getEmail(),
                "Password Reset Request",
                "Hello " + user.getFullName() + ", use this single-use token to reset your TalentIQ AI password: " + rawToken);

        // Development-only delivery fallback when SMTP is not configured.
        if ("development".equalsIgnoreCase(environment)) {
            log.info("[DEV ONLY] Password reset token generated for user {} (SMTP not configured). Token: {}",
                    user.getId(), rawToken);
        } else {
            log.info("Password reset token generated for user {}. Configure SMTP provider for email delivery.",
                    user.getId());
        }
    }

    public void resetPassword(ResetPasswordRequest request) {
        if (!request.newPassword().equals(request.confirmPassword())) {
            throw new IllegalArgumentException("New password and confirm password do not match");
        }

        String tokenHash = sha256(request.token().trim());
        PasswordResetToken resetToken = passwordResetTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired password reset token"));

        if (resetToken.isUsed() || resetToken.getExpiresAt().isBefore(Instant.now())) {
            throw new IllegalArgumentException("Invalid or expired password reset token");
        }

        User user = userRepository.findById(resetToken.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired password reset token"));

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        resetToken.setUsed(true);
        passwordResetTokenRepository.save(resetToken);
    }

    private String sha256(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashed = digest.digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hashed);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 algorithm not available", ex);
        }
    }
}
