package com.talentiq.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "applications")
@CompoundIndex(name = "unique_candidate_job_idx", def = "{'candidateId': 1, 'jobId': 1}", unique = true)
public class Application {

    @Id
    private String id;

    @Indexed
    private String candidateId;

    @Indexed
    private String jobId;

    @Indexed
    private String recruiterId;

    private String submittedResumeId;
    private String submittedResumeFileName;
    private String coverLetter;

    @Indexed
    private ApplicationStatus status = ApplicationStatus.APPLIED;

    private String shortlistReason;
    private Instant shortlistedAt;
    private String shortlistedBy;
    private String withdrawalReason;
    private Instant withdrawnAt;
    private String finalDecisionReason;
    private List<ReviewNote> privateNotes = new ArrayList<>();
    private List<String> candidateVisibleMessages = new ArrayList<>();

    private Instant appliedAt;
    private Instant updatedAt;

    @Version
    private Long version;

    public Application() {}

    public record ReviewNote(String authorId, String authorName, String note, Instant createdAt) {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCandidateId() { return candidateId; }
    public void setCandidateId(String candidateId) { this.candidateId = candidateId; }
    public String getJobId() { return jobId; }
    public void setJobId(String jobId) { this.jobId = jobId; }
    public String getRecruiterId() { return recruiterId; }
    public void setRecruiterId(String recruiterId) { this.recruiterId = recruiterId; }
    public String getSubmittedResumeId() { return submittedResumeId; }
    public void setSubmittedResumeId(String submittedResumeId) { this.submittedResumeId = submittedResumeId; }
    public String getSubmittedResumeFileName() { return submittedResumeFileName; }
    public void setSubmittedResumeFileName(String submittedResumeFileName) { this.submittedResumeFileName = submittedResumeFileName; }
    public String getCoverLetter() { return coverLetter; }
    public void setCoverLetter(String coverLetter) { this.coverLetter = coverLetter; }
    public ApplicationStatus getStatus() { return status; }
    public void setStatus(ApplicationStatus status) { this.status = status; }
    public String getShortlistReason() { return shortlistReason; }
    public void setShortlistReason(String shortlistReason) { this.shortlistReason = shortlistReason; }
    public Instant getShortlistedAt() { return shortlistedAt; }
    public void setShortlistedAt(Instant shortlistedAt) { this.shortlistedAt = shortlistedAt; }
    public String getShortlistedBy() { return shortlistedBy; }
    public void setShortlistedBy(String shortlistedBy) { this.shortlistedBy = shortlistedBy; }
    public String getWithdrawalReason() { return withdrawalReason; }
    public void setWithdrawalReason(String withdrawalReason) { this.withdrawalReason = withdrawalReason; }
    public Instant getWithdrawnAt() { return withdrawnAt; }
    public void setWithdrawnAt(Instant withdrawnAt) { this.withdrawnAt = withdrawnAt; }
    public String getFinalDecisionReason() { return finalDecisionReason; }
    public void setFinalDecisionReason(String finalDecisionReason) { this.finalDecisionReason = finalDecisionReason; }
    public List<ReviewNote> getPrivateNotes() { return privateNotes; }
    public void setPrivateNotes(List<ReviewNote> privateNotes) { this.privateNotes = privateNotes; }
    public List<String> getCandidateVisibleMessages() { return candidateVisibleMessages; }
    public void setCandidateVisibleMessages(List<String> candidateVisibleMessages) { this.candidateVisibleMessages = candidateVisibleMessages; }
    public Instant getAppliedAt() { return appliedAt; }
    public void setAppliedAt(Instant appliedAt) { this.appliedAt = appliedAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    public Long getVersion() { return version; }
    public void setVersion(Long version) { this.version = version; }
}
