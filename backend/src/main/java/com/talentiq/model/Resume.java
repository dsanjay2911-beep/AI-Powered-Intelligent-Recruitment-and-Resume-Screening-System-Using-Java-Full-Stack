package com.talentiq.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "resumes")
public class Resume {

    @Id
    private String id;

    @Indexed
    private String ownerUserId;

    private String uploadedByUserId;
    private String jobId;
    private String submissionReference;
    private boolean authorizedByCandidate = true;

    private String title;
    private String originalFileName;
    private String storedFileReference;
    private String contentType;
    private long fileSize;
    private String checksum;
    private int version = 1;
    private String parentResumeId;
    private boolean isDefault = false;
    private boolean deleted = false;

    private ResumeProcessingStatus processingStatus = ResumeProcessingStatus.NOT_ANALYZED;
    private Instant createdAt;
    private Instant updatedAt;

    public Resume() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getOwnerUserId() { return ownerUserId; }
    public void setOwnerUserId(String ownerUserId) { this.ownerUserId = ownerUserId; }
    public String getUploadedByUserId() { return uploadedByUserId; }
    public void setUploadedByUserId(String uploadedByUserId) { this.uploadedByUserId = uploadedByUserId; }
    public String getJobId() { return jobId; }
    public void setJobId(String jobId) { this.jobId = jobId; }
    public String getSubmissionReference() { return submissionReference; }
    public void setSubmissionReference(String submissionReference) { this.submissionReference = submissionReference; }
    public boolean isAuthorizedByCandidate() { return authorizedByCandidate; }
    public void setAuthorizedByCandidate(boolean authorizedByCandidate) { this.authorizedByCandidate = authorizedByCandidate; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getOriginalFileName() { return originalFileName; }
    public void setOriginalFileName(String originalFileName) { this.originalFileName = originalFileName; }
    public String getStoredFileReference() { return storedFileReference; }
    public void setStoredFileReference(String storedFileReference) { this.storedFileReference = storedFileReference; }
    public String getContentType() { return contentType; }
    public void setContentType(String contentType) { this.contentType = contentType; }
    public long getFileSize() { return fileSize; }
    public void setFileSize(long fileSize) { this.fileSize = fileSize; }
    public String getChecksum() { return checksum; }
    public void setChecksum(String checksum) { this.checksum = checksum; }
    public int getVersion() { return version; }
    public void setVersion(int version) { this.version = version; }
    public String getParentResumeId() { return parentResumeId; }
    public void setParentResumeId(String parentResumeId) { this.parentResumeId = parentResumeId; }
    public boolean isDefault() { return isDefault; }
    public void setDefault(boolean aDefault) { isDefault = aDefault; }
    public boolean isDeleted() { return deleted; }
    public void setDeleted(boolean deleted) { this.deleted = deleted; }
    public ResumeProcessingStatus getProcessingStatus() { return processingStatus; }
    public void setProcessingStatus(ResumeProcessingStatus processingStatus) { this.processingStatus = processingStatus; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
