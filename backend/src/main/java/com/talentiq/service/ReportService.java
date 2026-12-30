package com.talentiq.service;

import com.talentiq.model.Application;
import com.talentiq.model.ApplicationStatus;
import com.talentiq.model.Interview;
import com.talentiq.model.InterviewStatus;
import com.talentiq.model.Job;
import com.talentiq.repository.ApplicationRepository;
import com.talentiq.repository.InterviewRepository;
import com.talentiq.repository.JobRepository;
import com.talentiq.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.EnumMap;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ReportService {

    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final UserRepository userRepository;
    private final JobService jobService;

    public ReportService(
            JobRepository jobRepository,
            ApplicationRepository applicationRepository,
            InterviewRepository interviewRepository,
            UserRepository userRepository,
            JobService jobService
    ) {
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.interviewRepository = interviewRepository;
        this.userRepository = userRepository;
        this.jobService = jobService;
    }

    public Map<String, Object> getRecruiterReport(String recruiterId, String jobIdFilter) {
        List<Job> jobs = jobService.getRecruiterJobs(recruiterId);
        var allowedJobIds = jobs.stream().map(Job::getId).collect(java.util.stream.Collectors.toSet());
        List<Application> apps = applicationRepository.findAll().stream()
                .filter(a -> allowedJobIds.contains(a.getJobId()) || recruiterId.equals(a.getRecruiterId()))
                .toList();
        List<Interview> interviews = interviewRepository.findByRecruiterIdOrderByScheduledAtAsc(recruiterId);

        if (jobIdFilter != null && !jobIdFilter.isBlank()) {
            jobs = jobs.stream().filter(j -> jobIdFilter.equals(j.getId())).toList();
            apps = apps.stream().filter(a -> jobIdFilter.equals(a.getJobId())).toList();
            interviews = interviews.stream().filter(i -> jobIdFilter.equals(i.getJobId())).toList();
        }

        Map<ApplicationStatus, Long> statusCounts = new EnumMap<>(ApplicationStatus.class);
        for (ApplicationStatus s : ApplicationStatus.values()) {
            statusCounts.put(s, 0L);
        }
        for (Application a : apps) {
            statusCounts.put(a.getStatus(), statusCounts.getOrDefault(a.getStatus(), 0L) + 1);
        }

        Map<InterviewStatus, Long> interviewCounts = new EnumMap<>(InterviewStatus.class);
        for (InterviewStatus s : InterviewStatus.values()) {
            interviewCounts.put(s, 0L);
        }
        for (Interview i : interviews) {
            interviewCounts.put(i.getStatus(), interviewCounts.getOrDefault(i.getStatus(), 0L) + 1);
        }

        List<Map<String, Object>> jobWise = jobs.stream().map(j -> {
            long count = applicationRepository.countByJobId(j.getId());
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("jobId", j.getId());
            row.put("title", j.getTitle());
            row.put("status", j.getStatus());
            row.put("applications", count);
            return row;
        }).toList();

        Map<String, Long> skillDemand = new HashMap<>();
        for (Job j : jobs) {
            if (j.getRequiredSkills() != null) {
                for (String skill : j.getRequiredSkills()) {
                    skillDemand.put(skill, skillDemand.getOrDefault(skill, 0L) + 1);
                }
            }
        }

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("totalJobs", jobs.size());
        report.put("totalApplications", apps.size());
        report.put("totalInterviews", interviews.size());
        report.put("statusDistribution", statusCounts);
        report.put("interviewDistribution", interviewCounts);
        report.put("jobWiseApplications", jobWise);
        report.put("skillDemand", skillDemand.entrySet().stream()
                .sorted((a, b) -> Long.compare(b.getValue(), a.getValue()))
                .limit(10)
                .map(e -> Map.of("skill", e.getKey(), "count", e.getValue()))
                .toList());
        return report;
    }

    public String exportApplicationsCsv(String recruiterId, String jobIdFilter) {
        List<Application> apps = applicationRepository.findByRecruiterIdOrderByAppliedAtDesc(recruiterId);
        if (jobIdFilter != null && !jobIdFilter.isBlank()) {
            apps = apps.stream().filter(a -> jobIdFilter.equals(a.getJobId())).toList();
        }

        StringBuilder csv = new StringBuilder();
        csv.append("ApplicationId,JobTitle,CandidateName,Status,AppliedAt,ShortlistReason\n");
        for (Application a : apps) {
            String jobTitle = jobRepository.findById(a.getJobId()).map(Job::getTitle).orElse("Unavailable");
            String candidateName = userRepository.findById(a.getCandidateId()).map(u -> u.getFullName()).orElse("Candidate");
            csv.append(safeCsv(a.getId())).append(',')
               .append(safeCsv(jobTitle)).append(',')
               .append(safeCsv(candidateName)).append(',')
               .append(safeCsv(a.getStatus().name())).append(',')
               .append(safeCsv(String.valueOf(a.getAppliedAt()))).append(',')
               .append(safeCsv(a.getShortlistReason() != null ? a.getShortlistReason() : ""))
               .append('\n');
        }
        return csv.toString();
    }

    // Protect CSV exports from spreadsheet formula injection (=, +, -, @)
    private String safeCsv(String raw) {
        if (raw == null) return "\"\"";
        String value = raw.replace("\"", "\"\"");
        if (value.startsWith("=") || value.startsWith("+") || value.startsWith("-") || value.startsWith("@")) {
            value = "'" + value;
        }
        return "\"" + value + "\"";
    }
}
