package com.talentiq.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "candidate_profiles")
public class CandidateProfile {

    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;

    private String fullName;
    private String email;
    private String mobile;
    private String headline;
    private String location;
    private String summary;
    private String profilePhotoReference;
    private List<String> skills = new ArrayList<>();
    private List<EducationEntry> education = new ArrayList<>();
    private List<ExperienceEntry> experience = new ArrayList<>();
    private List<ProjectEntry> projects = new ArrayList<>();
    private List<CertificationEntry> certifications = new ArrayList<>();
    private List<String> portfolioLinks = new ArrayList<>();
    private String githubUrl;
    private String linkedinUrl;
    private String portfolioUrl;
    private boolean emailNotificationsEnabled = true;
    private boolean applicationAlertsEnabled = true;
    private Instant createdAt;
    private Instant updatedAt;

    public CandidateProfile() {}

    public record EducationEntry(
            String id, String institution, String degree, String specialization,
            String startYear, String endYear, String grade
    ) {}

    public record ExperienceEntry(
            String id, String companyName, String jobTitle, String employmentType,
            String startDate, String endDate, boolean currentlyWorking, String responsibilities
    ) {}

    public record ProjectEntry(
            String id, String title, String description, List<String> technologies, String projectUrl
    ) {}

    public record CertificationEntry(
            String id, String name, String issuingOrganization, String issueDate, String credentialUrl
    ) {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }
    public String getHeadline() { return headline; }
    public void setHeadline(String headline) { this.headline = headline; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getProfilePhotoReference() { return profilePhotoReference; }
    public void setProfilePhotoReference(String profilePhotoReference) { this.profilePhotoReference = profilePhotoReference; }
    public List<String> getSkills() { return skills; }
    public void setSkills(List<String> skills) { this.skills = skills; }
    public List<EducationEntry> getEducation() { return education; }
    public void setEducation(List<EducationEntry> education) { this.education = education; }
    public List<ExperienceEntry> getExperience() { return experience; }
    public void setExperience(List<ExperienceEntry> experience) { this.experience = experience; }
    public List<ProjectEntry> getProjects() { return projects; }
    public void setProjects(List<ProjectEntry> projects) { this.projects = projects; }
    public List<CertificationEntry> getCertifications() { return certifications; }
    public void setCertifications(List<CertificationEntry> certifications) { this.certifications = certifications; }
    public List<String> getPortfolioLinks() { return portfolioLinks; }
    public void setPortfolioLinks(List<String> portfolioLinks) { this.portfolioLinks = portfolioLinks; }
    public String getGithubUrl() { return githubUrl; }
    public void setGithubUrl(String githubUrl) { this.githubUrl = githubUrl; }
    public String getLinkedinUrl() { return linkedinUrl; }
    public void setLinkedinUrl(String linkedinUrl) { this.linkedinUrl = linkedinUrl; }
    public String getPortfolioUrl() { return portfolioUrl; }
    public void setPortfolioUrl(String portfolioUrl) { this.portfolioUrl = portfolioUrl; }
    public boolean isEmailNotificationsEnabled() { return emailNotificationsEnabled; }
    public void setEmailNotificationsEnabled(boolean emailNotificationsEnabled) { this.emailNotificationsEnabled = emailNotificationsEnabled; }
    public boolean isApplicationAlertsEnabled() { return applicationAlertsEnabled; }
    public void setApplicationAlertsEnabled(boolean applicationAlertsEnabled) { this.applicationAlertsEnabled = applicationAlertsEnabled; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
