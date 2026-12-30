package com.talentiq.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.Set;
import java.util.regex.Pattern;

/**
 * Sends SMTP email notifications asynchronously when talentiq.mail.enabled=true.
 * Falls back to structured server logging when SMTP is disabled or unconfigured.
 */
@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    private static final Pattern REAL_EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");
    private static final Set<String> BLOCKED_DUMMY_DOMAINS = Set.of(
            "example.com", "example.org", "example.net", "test.com", "invalid.com",
            "mailinator.com", "tempmail.com", "10minutemail.com", "yopmail.com", "fake.com"
    );

    public static void validateRealEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("A valid email address is required");
        }
        String normalized = email.trim().toLowerCase();
        if (!REAL_EMAIL_PATTERN.matcher(normalized).matches()) {
            throw new IllegalArgumentException("Please enter a valid email address (e.g. name@gmail.com)");
        }
        String domain = normalized.substring(normalized.indexOf('@') + 1);
        if (BLOCKED_DUMMY_DOMAINS.contains(domain) || domain.endsWith(".test") || domain.endsWith(".local")) {
            throw new IllegalArgumentException("Please use a real, active email address (placeholder domains like " + domain + " are not allowed)");
        }
    }

    private final JavaMailSender mailSender;

    @Value("${talentiq.mail.enabled:false}")
    private boolean mailEnabled;

    @Value("${talentiq.mail.from:noreply@talentiq.ai}")
    private String fromAddress;

    @Value("${spring.mail.username:}")
    private String smtpUsername;

    @Value("${spring.mail.password:}")
    private String smtpPassword;

    public EmailService(@Autowired(required = false) JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Async
    public void sendNotificationEmail(String toEmail, String subject, String body) {
        if (toEmail == null || toEmail.isBlank()) {
            return;
        }
        if (!mailEnabled || mailSender == null || smtpUsername == null || smtpUsername.isBlank()
                || "your-email@gmail.com".equalsIgnoreCase(smtpUsername.trim())
                || smtpPassword == null || smtpPassword.isBlank()
                || "your-16-char-gmail-app-password".equals(smtpPassword.trim())) {
            log.info("[SMTP LOG ONLY — update MAIL_USERNAME & MAIL_PASSWORD in backend/.env to send real email] To: {} | Subject: {} | Body: {}", toEmail, subject, body);
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            String senderEmail = (fromAddress != null && !fromAddress.isBlank() && !"your-email@gmail.com".equalsIgnoreCase(fromAddress.trim()))
                    ? fromAddress.trim()
                    : smtpUsername.trim();
            message.setFrom(senderEmail);
            message.setTo(toEmail.trim());
            message.setSubject("[TalentIQ AI] " + subject);
            message.setText(body + "\n\n--\nTalentIQ AI — Smarter Recruitment. Better Opportunities.");
            mailSender.send(message);
            log.info("SMTP notification email sent to {} ({})", toEmail, subject);
        } catch (Exception ex) {
            log.warn("Failed to send SMTP email to {}: {}", toEmail, ex.getMessage());
        }
    }
}
