package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.exception.ConflictException;
import com.talentiq.exception.ResourceNotFoundException;
import com.talentiq.model.*;
import com.talentiq.repository.*;
import com.talentiq.security.CustomUserDetails;
import com.talentiq.service.ActivityLogService;
import com.talentiq.service.NotificationService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

@RestController
@Tag(name = "College & University Master Data", description = "Verified college/university master CRUD, CSV bulk import, export, and candidate requests")
public class CollegeMasterController {

    private final CollegeRepository collegeRepository;
    private final UniversityRepository universityRepository;
    private final CourseMasterRepository courseRepository;
    private final QualificationRepository qualificationRepository;
    private final CollegeRequestRepository requestRepository;
    private final CollegeImportHistoryRepository importHistoryRepository;
    private final NotificationService notificationService;
    private final ActivityLogService activityLogService;

    public CollegeMasterController(
            CollegeRepository collegeRepository,
            UniversityRepository universityRepository,
            CourseMasterRepository courseRepository,
            QualificationRepository qualificationRepository,
            CollegeRequestRepository requestRepository,
            CollegeImportHistoryRepository importHistoryRepository,
            NotificationService notificationService,
            ActivityLogService activityLogService
    ) {
        this.collegeRepository = collegeRepository;
        this.universityRepository = universityRepository;
        this.courseRepository = courseRepository;
        this.qualificationRepository = qualificationRepository;
        this.requestRepository = requestRepository;
        this.importHistoryRepository = importHistoryRepository;
        this.notificationService = notificationService;
        this.activityLogService = activityLogService;
    }

    // ==================== SHARED AUTHORIZED MASTER READ APIS ====================

    @GetMapping("/api/v1/master/colleges")
    public ResponseEntity<ApiResponse<List<College>>> masterColleges(
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String q
    ) {
        List<College> list = collegeRepository.findByActiveTrueOrderByNameAsc().stream()
                .filter(c -> state == null || state.isBlank() || state.equalsIgnoreCase(c.getState()))
                .filter(c -> district == null || district.isBlank() || district.equalsIgnoreCase(c.getDistrict()))
                .filter(c -> q == null || q.isBlank()
                        || (c.getName() != null && c.getName().toLowerCase().contains(q.toLowerCase()))
                        || (c.getOfficialCode() != null && c.getOfficialCode().toLowerCase().contains(q.toLowerCase())))
                .toList();
        return ResponseEntity.ok(ApiResponse.ok("Active colleges retrieved", list));
    }

    @GetMapping("/api/v1/master/universities")
    public ResponseEntity<ApiResponse<List<University>>> masterUniversities() {
        return ResponseEntity.ok(ApiResponse.ok("Active universities retrieved", universityRepository.findByActiveTrueOrderByNameAsc()));
    }

    @GetMapping("/api/v1/master/qualifications")
    public ResponseEntity<ApiResponse<List<QualificationMaster>>> masterQualifications() {
        List<QualificationMaster> active = qualificationRepository.findAll().stream()
                .filter(QualificationMaster::isActive)
                .toList();
        return ResponseEntity.ok(ApiResponse.ok("Active qualifications retrieved", active));
    }

    @GetMapping("/api/v1/master/courses")
    public ResponseEntity<ApiResponse<List<CourseMaster>>> masterCourses() {
        return ResponseEntity.ok(ApiResponse.ok("Active courses retrieved", courseRepository.findByActiveTrueOrderByNameAsc()));
    }

    // ==================== ADMIN COLLEGES CRUD ====================

    @GetMapping("/api/v1/admin/colleges")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<College>>> listColleges() {
        return ResponseEntity.ok(ApiResponse.ok("Colleges retrieved", collegeRepository.findAll()));
    }

    @GetMapping("/api/v1/admin/colleges/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<College>> getCollege(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok("College retrieved",
                collegeRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("College not found"))));
    }

    @PostMapping("/api/v1/admin/colleges")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<College>> createCollege(
            @AuthenticationPrincipal CustomUserDetails admin,
            @RequestBody College incoming
    ) {
        if (incoming.getName() == null || incoming.getName().isBlank()) {
            throw new IllegalArgumentException("College name is required");
        }
        String name = incoming.getName().trim();
        String district = incoming.getDistrict() != null ? incoming.getDistrict().trim() : "";
        if (collegeRepository.findByNameIgnoreCaseAndDistrictIgnoreCase(name, district).isPresent()) {
            throw new ConflictException("A college with this name already exists in the selected district");
        }
        Instant now = Instant.now();
        incoming.setName(name);
        incoming.setDistrict(district);
        incoming.setActive(true);
        if (incoming.getVerificationStatus() == null || incoming.getVerificationStatus().isBlank()) {
            incoming.setVerificationStatus("PENDING");
        }
        if ("VERIFIED".equalsIgnoreCase(incoming.getVerificationStatus()) && incoming.getLastVerifiedDate() == null) {
            incoming.setLastVerifiedDate(LocalDate.now());
        }
        incoming.setCreatedAt(now);
        incoming.setUpdatedAt(now);
        College saved = collegeRepository.save(incoming);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "COLLEGE_CREATED", "COLLEGE", saved.getId(), saved.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("College created", saved));
    }

    @PatchMapping("/api/v1/admin/colleges/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<College>> updateCollege(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody College incoming
    ) {
        College existing = collegeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("College not found"));
        if (incoming.getName() != null && !incoming.getName().isBlank()) existing.setName(incoming.getName().trim());
        if (incoming.getOfficialCode() != null) existing.setOfficialCode(incoming.getOfficialCode());
        if (incoming.getAisheCode() != null) existing.setAisheCode(incoming.getAisheCode());
        if (incoming.getCollegeType() != null) existing.setCollegeType(incoming.getCollegeType());
        if (incoming.getUniversityId() != null) existing.setUniversityId(incoming.getUniversityId());
        if (incoming.getUniversityName() != null) existing.setUniversityName(incoming.getUniversityName());
        if (incoming.getState() != null) existing.setState(incoming.getState());
        if (incoming.getDistrict() != null) existing.setDistrict(incoming.getDistrict());
        if (incoming.getCity() != null) existing.setCity(incoming.getCity());
        if (incoming.getAddress() != null) existing.setAddress(incoming.getAddress());
        if (incoming.getPostalCode() != null) existing.setPostalCode(incoming.getPostalCode());
        if (incoming.getWebsite() != null) existing.setWebsite(incoming.getWebsite());
        if (incoming.getPublicContact() != null) existing.setPublicContact(incoming.getPublicContact());
        if (incoming.getCourses() != null) existing.setCourses(incoming.getCourses());
        if (incoming.getSource() != null) existing.setSource(incoming.getSource());
        if (incoming.getSourceUrl() != null) existing.setSourceUrl(incoming.getSourceUrl());
        if (incoming.getVerificationStatus() != null && !incoming.getVerificationStatus().isBlank()) {
            existing.setVerificationStatus(incoming.getVerificationStatus().toUpperCase());
            if ("VERIFIED".equalsIgnoreCase(incoming.getVerificationStatus())) {
                existing.setLastVerifiedDate(LocalDate.now());
            }
        }
        existing.setAutonomous(incoming.isAutonomous());
        existing.setActive(incoming.isActive());
        existing.setUpdatedAt(Instant.now());
        College saved = collegeRepository.save(existing);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "COLLEGE_UPDATED", "COLLEGE", saved.getId(), saved.getName());
        return ResponseEntity.ok(ApiResponse.ok("College updated", saved));
    }

    @DeleteMapping("/api/v1/admin/colleges/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deactivateCollege(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id
    ) {
        College existing = collegeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("College not found"));
        existing.setActive(false); // Soft deactivate to preserve candidate education history
        existing.setUpdatedAt(Instant.now());
        collegeRepository.save(existing);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "COLLEGE_DEACTIVATED", "COLLEGE", id, existing.getName());
        return ResponseEntity.ok(ApiResponse.ok("College deactivated (historical references preserved)", null));
    }

    // ==================== CSV BULK IMPORT & EXPORT ====================

    @PostMapping("/api/v1/admin/colleges/import/preview")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> previewImport(@RequestBody Map<String, String> body) {
        String csv = body.getOrDefault("csvContent", "");
        String[] lines = csv.split("\\r?\\n");
        List<Map<String, Object>> validRows = new ArrayList<>();
        List<Map<String, Object>> invalidRows = new ArrayList<>();
        List<Map<String, Object>> duplicateRows = new ArrayList<>();

        for (int i = 1; i < lines.length; i++) {
            String line = lines[i].trim();
            if (line.isEmpty()) continue;
            String[] cols = line.split(",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)", -1);
            String name = col(cols, 0);
            String officialCode = col(cols, 1);
            String collegeType = col(cols, 2);
            String universityName = col(cols, 3);
            String state = col(cols, 4);
            String district = col(cols, 5);
            String city = col(cols, 6);
            String website = col(cols, 7);
            String sourceUrl = col(cols, 8);

            if (name.isBlank() || state.isBlank() || district.isBlank()) {
                invalidRows.add(Map.of("row", i + 1, "name", name, "reason", "Missing required name, state, or district"));
                continue;
            }
            if (collegeRepository.findByNameIgnoreCaseAndDistrictIgnoreCase(name, district).isPresent()) {
                duplicateRows.add(Map.of("row", i + 1, "name", name, "district", district, "reason", "Already exists in MongoDB"));
                continue;
            }
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("row", i + 1);
            row.put("name", name);
            row.put("officialCode", officialCode);
            row.put("collegeType", collegeType.isBlank() ? "SELF_FINANCING" : collegeType.toUpperCase());
            row.put("universityName", universityName);
            row.put("state", state);
            row.put("district", district);
            row.put("city", city);
            row.put("website", website);
            row.put("sourceUrl", sourceUrl);
            validRows.add(row);
        }
        return ResponseEntity.ok(ApiResponse.ok("CSV preview generated", Map.of(
                "totalRows", validRows.size() + invalidRows.size() + duplicateRows.size(),
                "validRows", validRows,
                "invalidRows", invalidRows,
                "duplicateRows", duplicateRows
        )));
    }

    @PostMapping("/api/v1/admin/colleges/import/confirm")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CollegeImportHistory>> confirmImport(
            @AuthenticationPrincipal CustomUserDetails admin,
            @RequestBody Map<String, Object> body
    ) {
        String fileName = String.valueOf(body.getOrDefault("fileName", "colleges_import.csv"));
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> rows = (List<Map<String, Object>>) body.getOrDefault("validRows", List.of());
        Instant now = Instant.now();
        int imported = 0;
        int skipped = 0;
        List<String> errors = new ArrayList<>();

        for (Map<String, Object> r : rows) {
            String name = String.valueOf(r.getOrDefault("name", "")).trim();
            String district = String.valueOf(r.getOrDefault("district", "")).trim();
            if (name.isBlank() || district.isBlank()) {
                errors.add("Skipped blank row");
                continue;
            }
            if (collegeRepository.findByNameIgnoreCaseAndDistrictIgnoreCase(name, district).isPresent()) {
                skipped++;
                continue;
            }
            College c = new College();
            c.setName(name);
            c.setOfficialCode(String.valueOf(r.getOrDefault("officialCode", "")));
            c.setCollegeType(String.valueOf(r.getOrDefault("collegeType", "SELF_FINANCING")));
            c.setUniversityName(String.valueOf(r.getOrDefault("universityName", "")));
            c.setState(String.valueOf(r.getOrDefault("state", "")));
            c.setDistrict(district);
            c.setCity(String.valueOf(r.getOrDefault("city", "")));
            c.setWebsite(String.valueOf(r.getOrDefault("website", "")));
            c.setSourceUrl(String.valueOf(r.getOrDefault("sourceUrl", "")));
            c.setSource("Admin CSV Bulk Import");
            c.setVerificationStatus("PENDING"); // Never auto-mark unverified CSV imports as verified
            c.setActive(true);
            c.setCreatedAt(now);
            c.setUpdatedAt(now);
            collegeRepository.save(c);
            imported++;
        }

        CollegeImportHistory history = new CollegeImportHistory();
        history.setFileName(fileName);
        history.setImportedByUserId(admin.getUser().getId());
        history.setImportedByEmail(admin.getUser().getEmail());
        history.setTotalRows(rows.size());
        history.setImportedCount(imported);
        history.setSkippedDuplicateCount(skipped);
        history.setErrorCount(errors.size());
        history.setErrors(errors);
        history.setStatus(errors.isEmpty() ? "COMPLETED" : "PARTIAL");
        history.setImportedAt(now);
        CollegeImportHistory saved = importHistoryRepository.save(history);

        activityLogService.record(admin.getUser().getId(), "ADMIN", "COLLEGE_BULK_IMPORT", "COLLEGE", saved.getId(),
                fileName + " (imported=" + imported + ", skipped=" + skipped + ")");
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("College import completed", saved));
    }

    @GetMapping("/api/v1/admin/colleges/export")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> exportCollegesCsv() {
        StringBuilder sb = new StringBuilder("name,officialCode,aisheCode,collegeType,universityName,state,district,city,website,verificationStatus,active\n");
        for (College c : collegeRepository.findAll()) {
            sb.append(csv(c.getName())).append(',')
                    .append(csv(c.getOfficialCode())).append(',')
                    .append(csv(c.getAisheCode())).append(',')
                    .append(csv(c.getCollegeType())).append(',')
                    .append(csv(c.getUniversityName())).append(',')
                    .append(csv(c.getState())).append(',')
                    .append(csv(c.getDistrict())).append(',')
                    .append(csv(c.getCity())).append(',')
                    .append(csv(c.getWebsite())).append(',')
                    .append(csv(c.getVerificationStatus())).append(',')
                    .append(c.isActive()).append('\n');
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=talentiq-colleges-export.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(sb.toString());
    }

    // ==================== UNIVERSITIES CRUD ====================

    @GetMapping("/api/v1/admin/universities")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<University>>> listUniversities() {
        return ResponseEntity.ok(ApiResponse.ok("Universities retrieved", universityRepository.findAll()));
    }

    @PostMapping("/api/v1/admin/universities")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<University>> createUniversity(
            @AuthenticationPrincipal CustomUserDetails admin,
            @RequestBody University incoming
    ) {
        if (universityRepository.findByNameIgnoreCase(incoming.getName().trim()).isPresent()) {
            throw new ConflictException("University already exists");
        }
        Instant now = Instant.now();
        incoming.setName(incoming.getName().trim());
        incoming.setActive(true);
        incoming.setCreatedAt(now);
        incoming.setUpdatedAt(now);
        University saved = universityRepository.save(incoming);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "UNIVERSITY_CREATED", "UNIVERSITY", saved.getId(), saved.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("University created", saved));
    }

    @PatchMapping("/api/v1/admin/universities/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<University>> updateUniversity(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody University incoming
    ) {
        University u = universityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("University not found"));
        if (incoming.getName() != null && !incoming.getName().isBlank()) u.setName(incoming.getName().trim());
        if (incoming.getShortCode() != null) u.setShortCode(incoming.getShortCode());
        if (incoming.getType() != null) u.setType(incoming.getType());
        if (incoming.getState() != null) u.setState(incoming.getState());
        if (incoming.getCity() != null) u.setCity(incoming.getCity());
        if (incoming.getWebsite() != null) u.setWebsite(incoming.getWebsite());
        if (incoming.getVerificationStatus() != null) u.setVerificationStatus(incoming.getVerificationStatus());
        u.setActive(incoming.isActive());
        u.setUpdatedAt(Instant.now());
        University saved = universityRepository.save(u);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "UNIVERSITY_UPDATED", "UNIVERSITY", saved.getId(), saved.getName());
        return ResponseEntity.ok(ApiResponse.ok("University updated", saved));
    }

    // ==================== COURSES CRUD ====================

    @GetMapping("/api/v1/admin/courses")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CourseMaster>>> listCourses() {
        return ResponseEntity.ok(ApiResponse.ok("Courses retrieved", courseRepository.findAll()));
    }

    @PostMapping("/api/v1/admin/courses")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CourseMaster>> createCourse(
            @AuthenticationPrincipal CustomUserDetails admin,
            @RequestBody CourseMaster incoming
    ) {
        if (courseRepository.findByNameIgnoreCase(incoming.getName().trim()).isPresent()) {
            throw new ConflictException("Course already exists");
        }
        Instant now = Instant.now();
        incoming.setName(incoming.getName().trim());
        incoming.setActive(true);
        incoming.setCreatedAt(now);
        incoming.setUpdatedAt(now);
        CourseMaster saved = courseRepository.save(incoming);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "COURSE_CREATED", "COURSE", saved.getId(), saved.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Course created", saved));
    }

    @PatchMapping("/api/v1/admin/courses/{id}/toggle")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CourseMaster>> toggleCourse(@PathVariable String id) {
        CourseMaster c = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));
        c.setActive(!c.isActive());
        c.setUpdatedAt(Instant.now());
        return ResponseEntity.ok(ApiResponse.ok("Course updated", courseRepository.save(c)));
    }

    // ==================== IMPORT HISTORY ====================

    @GetMapping("/api/v1/admin/college-import-history")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CollegeImportHistory>>> importHistory() {
        return ResponseEntity.ok(ApiResponse.ok("Import history retrieved", importHistoryRepository.findAllByOrderByImportedAtDesc()));
    }

    // ==================== COLLEGE REQUESTS (CANDIDATE + ADMIN) ====================

    @GetMapping("/api/v1/candidate/college-requests")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<List<CollegeRequest>>> candidateCollegeRequests(
            @AuthenticationPrincipal CustomUserDetails candidate
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Your college requests loaded",
                requestRepository.findByRequestedByUserIdOrderByCreatedAtDesc(candidate.getUser().getId())));
    }

    @PostMapping("/api/v1/candidate/college-requests")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<CollegeRequest>> submitCollegeRequest(
            @AuthenticationPrincipal CustomUserDetails candidate,
            @RequestBody CollegeRequest incoming
    ) {
        if (incoming.getCollegeName() == null || incoming.getCollegeName().isBlank()) {
            throw new IllegalArgumentException("College name is required");
        }
        Instant now = Instant.now();
        incoming.setRequestedByUserId(candidate.getUser().getId());
        incoming.setRequestedByName(candidate.getUser().getFullName());
        incoming.setRequestedByEmail(candidate.getUser().getEmail());
        incoming.setStatus("PENDING");
        incoming.setCreatedAt(now);
        incoming.setUpdatedAt(now);
        CollegeRequest saved = requestRepository.save(incoming);
        activityLogService.record(candidate.getUser().getId(), "CANDIDATE", "COLLEGE_REQUEST_SUBMITTED", "COLLEGE_REQUEST", saved.getId(), saved.getCollegeName());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("College request submitted for admin review", saved));
    }

    @GetMapping("/api/v1/admin/college-requests")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CollegeRequest>>> adminCollegeRequests() {
        return ResponseEntity.ok(ApiResponse.ok("College requests retrieved", requestRepository.findAllByOrderByCreatedAtDesc()));
    }

    @PatchMapping("/api/v1/admin/college-requests/{id}/review")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CollegeRequest>> reviewCollegeRequest(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        CollegeRequest req = requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("College request not found"));
        String decision = body.getOrDefault("status", "").toUpperCase();
        if (!List.of("APPROVED", "REJECTED").contains(decision)) {
            throw new IllegalArgumentException("Status must be APPROVED or REJECTED");
        }
        String reason = body.getOrDefault("reviewReason", "");
        Instant now = Instant.now();
        req.setStatus(decision);
        req.setReviewReason(reason);
        req.setReviewedByUserId(admin.getUser().getId());
        req.setReviewedAt(now);
        req.setUpdatedAt(now);

        if ("APPROVED".equals(decision)) {
            College existing = collegeRepository
                    .findByNameIgnoreCaseAndDistrictIgnoreCase(req.getCollegeName().trim(), req.getDistrict() != null ? req.getDistrict().trim() : "")
                    .orElse(null);
            if (existing == null) {
                College c = new College();
                c.setName(req.getCollegeName().trim());
                c.setOfficialCode(req.getOfficialCode());
                c.setUniversityName(req.getUniversityName());
                c.setState(req.getState());
                c.setDistrict(req.getDistrict());
                c.setCity(req.getCity());
                c.setWebsite(req.getWebsite());
                c.setSource("Candidate Request (Admin Verified)");
                c.setVerificationStatus("VERIFIED");
                c.setLastVerifiedDate(LocalDate.now());
                c.setActive(true);
                c.setCreatedAt(now);
                c.setUpdatedAt(now);
                existing = collegeRepository.save(c);
            }
            req.setApprovedCollegeId(existing.getId());
        }

        CollegeRequest saved = requestRepository.save(req);
        if (req.getRequestedByUserId() != null) {
            notificationService.create(
                    req.getRequestedByUserId(),
                    "COLLEGE_REQUEST",
                    "College Request " + decision,
                    "Your request to add '" + req.getCollegeName() + "' was " + decision + (reason.isBlank() ? "." : ": " + reason),
                    "COLLEGE_REQUEST",
                    saved.getId()
            );
        }
        activityLogService.record(admin.getUser().getId(), "ADMIN", "COLLEGE_REQUEST_" + decision, "COLLEGE_REQUEST", saved.getId(), saved.getCollegeName());
        return ResponseEntity.ok(ApiResponse.ok("College request " + decision.toLowerCase(), saved));
    }

    private String col(String[] arr, int idx) {
        if (idx >= arr.length || arr[idx] == null) return "";
        return arr[idx].trim().replaceAll("^\"|\"$", "");
    }

    private String csv(String val) {
        if (val == null) return "";
        String escaped = val.replace("\"", "\"\"");
        return escaped.contains(",") || escaped.contains("\"") ? "\"" + escaped + "\"" : escaped;
    }
}
