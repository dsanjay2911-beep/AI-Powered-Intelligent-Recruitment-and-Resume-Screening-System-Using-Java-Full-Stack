package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.model.Resume;
import com.talentiq.security.CustomUserDetails;
import com.talentiq.service.ResumeService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/resumes")
@Tag(name = "Resumes", description = "Secure resume upload, versions, preview, download, and repository")
public class ResumeController {

    private final ResumeService resumeService;

    public ResumeController(ResumeService resumeService) {
        this.resumeService = resumeService;
    }

    @PostMapping("/upload")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<Resume>> upload(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) String title
    ) {
        Resume saved = resumeService.uploadCandidateResume(userDetails.getUser(), file, title);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Resume uploaded successfully", saved));
    }

    @PostMapping("/bulk-upload")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> bulkUpload(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) String jobId,
            @RequestParam(required = false) String submissionReference,
            @RequestParam("files") MultipartFile[] files
    ) {
        List<Map<String, Object>> results = resumeService.recruiterBulkUpload(
                userDetails.getUser(), jobId, submissionReference, files);
        return ResponseEntity.ok(ApiResponse.ok("Bulk resume upload processed", results));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<List<Resume>>> getMyResumes(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok("Resumes retrieved",
                resumeService.getCandidateResumes(userDetails.getUser().getId())));
    }

    @GetMapping("/recruiter")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<List<Resume>>> getRecruiterResumes(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok("Accessible resumes retrieved",
                resumeService.getRecruiterAccessibleResumes(userDetails.getUser())));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Resume>> getById(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Resume retrieved",
                resumeService.getResumeByIdAuthorized(id, userDetails.getUser())));
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<Resume>> rename(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Resume updated",
                resumeService.renameResume(userDetails.getUser(), id, body.get("title"))));
    }

    @PostMapping("/{id}/versions")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<Resume>> replaceVersion(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id,
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) String title
    ) {
        Resume next = resumeService.replaceWithNewVersion(userDetails.getUser(), id, file, title);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("New resume version uploaded", next));
    }

    @PatchMapping("/{id}/default")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<Resume>> setDefault(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Default resume updated",
                resumeService.setDefaultResume(userDetails.getUser(), id)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<Void>> delete(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id
    ) {
        resumeService.deleteResume(userDetails.getUser(), id);
        return ResponseEntity.ok(ApiResponse.ok("Resume deleted successfully", null));
    }

    @GetMapping("/{id}/preview")
    public ResponseEntity<Resource> preview(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id
    ) {
        Resume meta = resumeService.getResumeByIdAuthorized(id, userDetails.getUser());
        Resource file = resumeService.loadResumeFile(id, userDetails.getUser());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(meta.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + meta.getOriginalFileName() + "\"")
                .body(file);
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> download(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id
    ) {
        Resume meta = resumeService.getResumeByIdAuthorized(id, userDetails.getUser());
        Resource file = resumeService.loadResumeFile(id, userDetails.getUser());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(meta.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + meta.getOriginalFileName() + "\"")
                .body(file);
    }
}
