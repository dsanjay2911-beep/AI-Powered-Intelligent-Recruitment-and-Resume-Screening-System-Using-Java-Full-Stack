package com.talentiq.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "college_import_history")
public class CollegeImportHistory {

    @Id
    private String id;

    private String fileName;
    private String importedByUserId;
    private String importedByEmail;
    private int totalRows;
    private int importedCount;
    private int skippedDuplicateCount;
    private int errorCount;
    private List<String> errors = new ArrayList<>();
    private String status = "COMPLETED"; // COMPLETED, PARTIAL, FAILED
    private Instant importedAt;

    public CollegeImportHistory() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }
    public String getImportedByUserId() { return importedByUserId; }
    public void setImportedByUserId(String importedByUserId) { this.importedByUserId = importedByUserId; }
    public String getImportedByEmail() { return importedByEmail; }
    public void setImportedByEmail(String importedByEmail) { this.importedByEmail = importedByEmail; }
    public int getTotalRows() { return totalRows; }
    public void setTotalRows(int totalRows) { this.totalRows = totalRows; }
    public int getImportedCount() { return importedCount; }
    public void setImportedCount(int importedCount) { this.importedCount = importedCount; }
    public int getSkippedDuplicateCount() { return skippedDuplicateCount; }
    public void setSkippedDuplicateCount(int skippedDuplicateCount) { this.skippedDuplicateCount = skippedDuplicateCount; }
    public int getErrorCount() { return errorCount; }
    public void setErrorCount(int errorCount) { this.errorCount = errorCount; }
    public List<String> getErrors() { return errors; }
    public void setErrors(List<String> errors) { this.errors = errors; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getImportedAt() { return importedAt; }
    public void setImportedAt(Instant importedAt) { this.importedAt = importedAt; }
}
