package com.talentiq.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "interviews")
public class Interview {

    @Id
    private String id;

    @Indexed
    private String applicationId;

    @Indexed
    private String candidateId;

    @Indexed
    private String recruiterId;

    @Indexed
    private String jobId;

    private String title;
    private Instant scheduledAt;
    private int durationMinutes = 45;
    private InterviewMode mode = InterviewMode.ONLINE;
    private String meetingInformation;
    private String candidateInstructions;
    private InterviewStatus status = InterviewStatus.SCHEDULED;
    private String cancellationReason;
    private InterviewFeedback feedback;
    private Instant createdAt;
    private Instant updatedAt;

    public Interview() {}

    public record InterviewFeedback(
            Integer technicalKnowledge,
            Integer problemSolving,
            Integer communication,
            Integer relevantExperience,
            String strengths,
            String areasForImprovement,
            String comments,
            String recommendation,
            String submittedBy,
            Instant submittedAt
    ) {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getApplicationId() { return applicationId; }
    public void setApplicationId(String applicationId) { this.applicationId = applicationId; }
    public String getCandidateId() { return candidateId; }
    public void setCandidateId(String candidateId) { this.candidateId = candidateId; }
    public String getRecruiterId() { return recruiterId; }
    public void setRecruiterId(String recruiterId) { this.recruiterId = recruiterId; }
    public String getJobId() { return jobId; }
    public void setJobId(String jobId) { this.jobId = jobId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public Instant getScheduledAt() { return scheduledAt; }
    public void setScheduledAt(Instant scheduledAt) { this.scheduledAt = scheduledAt; }
    public int getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(int durationMinutes) { this.durationMinutes = durationMinutes; }
    public InterviewMode getMode() { return mode; }
    public void setMode(InterviewMode mode) { this.mode = mode; }
    public String getMeetingInformation() { return meetingInformation; }
    public void setMeetingInformation(String meetingInformation) { this.meetingInformation = meetingInformation; }
    public String getCandidateInstructions() { return candidateInstructions; }
    public void setCandidateInstructions(String candidateInstructions) { this.candidateInstructions = candidateInstructions; }
    public InterviewStatus getStatus() { return status; }
    public void setStatus(InterviewStatus status) { this.status = status; }
    public String getCancellationReason() { return cancellationReason; }
    public void setCancellationReason(String cancellationReason) { this.cancellationReason = cancellationReason; }
    public InterviewFeedback getFeedback() { return feedback; }
    public void setFeedback(InterviewFeedback feedback) { this.feedback = feedback; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
