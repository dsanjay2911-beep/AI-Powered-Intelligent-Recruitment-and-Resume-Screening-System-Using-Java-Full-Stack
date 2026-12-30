package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.security.CustomUserDetails;
import com.talentiq.service.ReportService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/reports")
@PreAuthorize("hasRole('RECRUITER')")
@Tag(name = "Reports", description = "Recruiter analytics and CSV export")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/recruitment")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRecruitmentReport(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) String jobId
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Recruitment report retrieved",
                reportService.getRecruiterReport(userDetails.getUser().getId(), jobId)));
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> exportCsv(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) String jobId
    ) {
        String csv = reportService.exportApplicationsCsv(userDetails.getUser().getId(), jobId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"talentiq-recruitment-report.csv\"")
                .body(csv.getBytes(StandardCharsets.UTF_8));
    }
}
