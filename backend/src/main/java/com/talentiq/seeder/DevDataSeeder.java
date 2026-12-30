package com.talentiq.seeder;

import com.talentiq.model.AccountStatus;
import com.talentiq.model.ActivityLog;
import com.talentiq.model.Application;
import com.talentiq.model.ApplicationHistory;
import com.talentiq.model.ApplicationStatus;
import com.talentiq.model.CandidateProfile;
import com.talentiq.model.EmploymentType;
import com.talentiq.model.Interview;
import com.talentiq.model.InterviewMode;
import com.talentiq.model.InterviewStatus;
import com.talentiq.model.Job;
import com.talentiq.model.JobCategory;
import com.talentiq.model.JobStatus;
import com.talentiq.model.Notification;
import com.talentiq.model.Resume;
import com.talentiq.model.ResumeProcessingStatus;
import com.talentiq.model.Role;
import com.talentiq.model.SavedJob;
import com.talentiq.model.SkillMaster;
import com.talentiq.model.User;
import com.talentiq.repository.ActivityLogRepository;
import com.talentiq.repository.ApplicationHistoryRepository;
import com.talentiq.repository.ApplicationRepository;
import com.talentiq.repository.CandidateProfileRepository;
import com.talentiq.repository.InterviewRepository;
import com.talentiq.repository.JobCategoryRepository;
import com.talentiq.repository.JobRepository;
import com.talentiq.repository.NotificationRepository;
import com.talentiq.repository.ResumeRepository;
import com.talentiq.repository.SavedJobRepository;
import com.talentiq.repository.SkillMasterRepository;
import com.talentiq.repository.UserRepository;
import com.talentiq.service.FileStorageService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
@ConditionalOnProperty(name = "talentiq.seeder.enabled", havingValue = "true")
public class DevDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DevDataSeeder.class);

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final JobCategoryRepository jobCategoryRepository;
    private final SkillMasterRepository skillMasterRepository;
    private final JobRepository jobRepository;
    private final ResumeRepository resumeRepository;
    private final ApplicationRepository applicationRepository;
    private final ApplicationHistoryRepository historyRepository;
    private final InterviewRepository interviewRepository;
    private final SavedJobRepository savedJobRepository;
    private final NotificationRepository notificationRepository;
    private final ActivityLogRepository activityLogRepository;
    private final FileStorageService fileStorageService;
    private final PasswordEncoder passwordEncoder;

    @Value("${talentiq.seeder.admin-password}")
    private String adminPassword;

    @Value("${talentiq.seeder.recruiter-password}")
    private String recruiterPassword;

    @Value("${talentiq.seeder.candidate-password}")
    private String candidatePassword;

    public DevDataSeeder(
            UserRepository userRepository,
            CandidateProfileRepository candidateProfileRepository,
            JobCategoryRepository jobCategoryRepository,
            SkillMasterRepository skillMasterRepository,
            JobRepository jobRepository,
            ResumeRepository resumeRepository,
            ApplicationRepository applicationRepository,
            ApplicationHistoryRepository historyRepository,
            InterviewRepository interviewRepository,
            SavedJobRepository savedJobRepository,
            NotificationRepository notificationRepository,
            ActivityLogRepository activityLogRepository,
            FileStorageService fileStorageService,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.jobCategoryRepository = jobCategoryRepository;
        this.skillMasterRepository = skillMasterRepository;
        this.jobRepository = jobRepository;
        this.resumeRepository = resumeRepository;
        this.applicationRepository = applicationRepository;
        this.historyRepository = historyRepository;
        this.interviewRepository = interviewRepository;
        this.savedJobRepository = savedJobRepository;
        this.notificationRepository = notificationRepository;
        this.activityLogRepository = activityLogRepository;
        this.fileStorageService = fileStorageService;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        log.info("Running idempotent development data seeder (Phase 03 target dataset)...");
        seedUsers();
        Map<String, JobCategory> categories = seedCategories();
        seedSkills();
        seedJobs(categories);
        seedResumes();
        seedApplicationsAndWorkflows();
        seedSavedJobs();
        seedNotifications();
        seedActivityLogs();
        log.info("Development data seeding complete.");
    }

    private void seedUsers() {
        createUserIfAbsent("TalentIQ Admin", "admin@talentiq.test", "9000000000", adminPassword, Role.ADMIN);
        createUserIfAbsent("Ananya Sharma", "recruiter@talentiq.test", "9000000101", recruiterPassword, Role.RECRUITER);
        createUserIfAbsent("Vikram Rao", "recruiter2@talentiq.test", "9000000102", recruiterPassword, Role.RECRUITER);
        createUserIfAbsent("Meera Nair", "recruiter3@talentiq.test", "9000000103", recruiterPassword, Role.RECRUITER);

        List<String[]> candidates = List.of(
                new String[]{"Arjun Kumar", "candidate@talentiq.test", "9000000201", "Java Full Stack Developer", "Chennai", "Java,Spring Boot,React,MongoDB"},
                new String[]{"Priya Menon", "candidate2@talentiq.test", "9000000202", "React Frontend Engineer", "Bengaluru", "React,TypeScript,Tailwind CSS,HTML"},
                new String[]{"Rohan Verma", "candidate3@talentiq.test", "9000000203", "Python Backend Developer", "Hyderabad", "Python,FastAPI,REST API,MongoDB"},
                new String[]{"Kavya Iyer", "candidate4@talentiq.test", "9000000204", "Data Analyst", "Pune", "Python,Pandas,NumPy,SQL"},
                new String[]{"Siddharth Das", "candidate5@talentiq.test", "9000000205", "QA Automation Tester", "Chennai", "Selenium,Postman,API Testing,Java"},
                new String[]{"Divya Krishnan", "candidate6@talentiq.test", "9000000206", "DevOps Engineer", "Bengaluru", "Linux,Docker,Git,CI/CD"},
                new String[]{"Karthik Reddy", "candidate7@talentiq.test", "9000000207", "UI/UX Designer", "Remote", "Figma,Wireframing,Prototyping,CSS"},
                new String[]{"Sneha Patel", "candidate8@talentiq.test", "9000000208", "Spring Boot Developer", "Hyderabad", "Java,Spring Boot,Spring Security,REST API"},
                new String[]{"Aditya Joshi", "candidate9@talentiq.test", "9000000209", "Frontend Intern", "Coimbatore", "HTML,CSS,JavaScript,React"},
                new String[]{"Neha Kulkarni", "candidate10@talentiq.test", "9000000210", "ML Enthusiast", "Bengaluru", "Python,Scikit-learn,Pandas,NLP"},
                new String[]{"Rahul Sen", "candidate11@talentiq.test", "9000000211", "Cloud Support Associate", "Mumbai", "AWS,Linux,Troubleshooting,Docker"},
                new String[]{"Aishwarya Rao", "candidate12@talentiq.test", "9000000212", "Playwright QA Engineer", "Pune", "Playwright,JavaScript,API Testing,Postman"},
                new String[]{"Manish Gupta", "candidate13@talentiq.test", "9000000213", "Full Stack Graduate", "Chennai", "Java,React,MongoDB,Git"},
                new String[]{"Pooja Sharma", "candidate14@talentiq.test", "9000000214", "Python Data Developer", "Hyderabad", "Python,Pandas,SQL,Machine Learning"},
                new String[]{"Varun Nair", "candidate15@talentiq.test", "9000000215", "Software Engineer Trainee", "Kochi", "Java,SQL,HTML,CSS"}
        );

        for (String[] c : candidates) {
            createCandidateIfAbsent(c[0], c[1], c[2], candidatePassword, c[3], c[4], List.of(c[5].split(",")));
        }
    }

    private User createUserIfAbsent(String name, String email, String mobile, String rawPassword, Role role) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() -> {
            Instant now = Instant.now();
            User user = new User();
            user.setFullName(name);
            user.setEmail(email.toLowerCase());
            user.setMobile(mobile);
            user.setPasswordHash(passwordEncoder.encode(rawPassword));
            user.setRole(role);
            user.setStatus(AccountStatus.ACTIVE);
            user.setCreatedAt(now);
            user.setUpdatedAt(now);
            return userRepository.save(user);
        });
    }

    private void createCandidateIfAbsent(String name, String email, String mobile, String rawPassword,
                                         String headline, String location, List<String> skills) {
        User user = createUserIfAbsent(name, email, mobile, rawPassword, Role.CANDIDATE);
        if (!candidateProfileRepository.existsByUserId(user.getId())) {
            Instant now = Instant.now();
            CandidateProfile profile = new CandidateProfile();
            profile.setUserId(user.getId());
            profile.setFullName(user.getFullName());
            profile.setEmail(user.getEmail());
            profile.setMobile(user.getMobile());
            profile.setHeadline(headline);
            profile.setLocation(location);
            profile.setSummary("Motivated " + headline + " skilled in " + String.join(", ", skills) + ".");
            profile.setSkills(skills);
            profile.setEducation(List.of(new CandidateProfile.EducationEntry(
                    "edu-1", "National Institute of Technology", "B.Tech", "Computer Science", "2022", "2026", "8.2 CGPA"
            )));
            profile.setCreatedAt(now);
            profile.setUpdatedAt(now);
            candidateProfileRepository.save(profile);
        }
    }

    private Map<String, JobCategory> seedCategories() {
        List<String[]> data = List.of(
                new String[]{"Software Development", "software-development", "Backend, full stack, and systems engineering roles."},
                new String[]{"Data Science", "data-science", "Analytics, machine learning, and data engineering roles."},
                new String[]{"Web Development", "web-development", "Frontend, React, and modern web application roles."},
                new String[]{"Cloud Computing", "cloud-computing", "Cloud support, DevOps, and infrastructure roles."},
                new String[]{"Software Testing", "software-testing", "Manual QA, automation testing, and reliability roles."},
                new String[]{"UI/UX Design", "ui-ux-design", "Product design, wireframing, and user research roles."},
                new String[]{"Cybersecurity", "cybersecurity", "Application security, IAM, and security operations roles."},
                new String[]{"IT Support", "it-support", "Technical support, troubleshooting, and service desk roles."}
        );

        Map<String, JobCategory> result = new HashMap<>();
        for (String[] item : data) {
            JobCategory category = jobCategoryRepository.findBySlug(item[1]).orElseGet(() -> {
                Instant now = Instant.now();
                JobCategory c = new JobCategory();
                c.setName(item[0]);
                c.setSlug(item[1]);
                c.setDescription(item[2]);
                c.setArchived(false);
                c.setCreatedAt(now);
                c.setUpdatedAt(now);
                return jobCategoryRepository.save(c);
            });
            result.put(category.getSlug(), category);
        }
        return result;
    }

    private void seedSkills() {
        List<String> skills = List.of(
                "Java", "Spring Boot", "Spring Security", "REST API", "Maven",
                "Python", "FastAPI", "Django", "Flask", "Pandas",
                "NumPy", "Scikit-learn", "spaCy", "NLP", "Machine Learning",
                "JavaScript", "TypeScript", "React", "Vite", "HTML",
                "CSS", "Tailwind CSS", "Node.js", "Express.js", "Next.js",
                "MongoDB", "SQL", "PostgreSQL", "MySQL", "Redis",
                "Docker", "Kubernetes", "AWS", "Azure", "GCP",
                "Linux", "Git", "GitHub Actions", "Jenkins", "CI/CD",
                "Selenium", "JUnit", "Playwright", "Postman", "API Testing",
                "Figma", "Wireframing", "Prototyping", "Network Security", "Troubleshooting"
        );
        for (String skillName : skills) {
            if (skillMasterRepository.findByNameIgnoreCase(skillName).isEmpty()) {
                Instant now = Instant.now();
                SkillMaster s = new SkillMaster();
                s.setName(skillName);
                s.setCategory("Technical");
                s.setAliases(List.of());
                s.setCreatedAt(now);
                s.setUpdatedAt(now);
                skillMasterRepository.save(s);
            }
        }
    }

    private void seedJobs(Map<String, JobCategory> categories) {
        String r1 = userRepository.findByEmailIgnoreCase("recruiter@talentiq.test").map(User::getId).orElse(null);
        String r2 = userRepository.findByEmailIgnoreCase("recruiter2@talentiq.test").map(User::getId).orElse(r1);
        String r3 = userRepository.findByEmailIgnoreCase("recruiter3@talentiq.test").map(User::getId).orElse(r1);

        LocalDate future = LocalDate.now().plusDays(45);
        LocalDate expired = LocalDate.now().minusDays(10);

        createJobIfAbsent("Java Full Stack Developer", "NovaTech Solutions", categories.get("software-development"), r1,
                "Chennai", EmploymentType.FULL_TIME, List.of("Java", "Spring Boot", "React", "MongoDB"), List.of("Git", "Docker"),
                0, 2, 450000, 750000, 3, JobStatus.PUBLISHED, future, 1);
        createJobIfAbsent("React Developer", "PixelCraft Digital", categories.get("web-development"), r1,
                "Bengaluru", EmploymentType.FULL_TIME, List.of("React", "TypeScript", "Tailwind CSS", "HTML"), List.of("Vite", "REST API"),
                1, 3, 500000, 850000, 2, JobStatus.PUBLISHED, future, 2);
        createJobIfAbsent("Python Developer", "DataForge Labs", categories.get("software-development"), r2,
                "Hyderabad", EmploymentType.FULL_TIME, List.of("Python", "FastAPI", "REST API", "MongoDB"), List.of("Docker", "Git"),
                0, 2, 420000, 700000, 2, JobStatus.PUBLISHED, future, 3);
        createJobIfAbsent("Data Analyst", "InsightPulse Analytics", categories.get("data-science"), r2,
                "Pune", EmploymentType.FULL_TIME, List.of("Python", "Pandas", "NumPy", "SQL"), List.of("Machine Learning", "Git"),
                0, 2, 400000, 650000, 2, JobStatus.PUBLISHED, future, 4);
        createJobIfAbsent("Software Tester", "QualityFirst Systems", categories.get("software-testing"), r3,
                "Chennai", EmploymentType.FULL_TIME, List.of("Selenium", "Postman", "API Testing"), List.of("Java", "Git"),
                0, 2, 320000, 520000, 3, JobStatus.PUBLISHED, future, 5);
        createJobIfAbsent("Junior DevOps Engineer", "CloudBridge Infra", categories.get("cloud-computing"), r3,
                "Bengaluru", EmploymentType.FULL_TIME, List.of("Linux", "Docker", "Git", "CI/CD"), List.of("AWS", "Jenkins"),
                0, 2, 480000, 780000, 1, JobStatus.PUBLISHED, future, 6);
        createJobIfAbsent("UI/UX Designer", "StudioFrame Interactive", categories.get("ui-ux-design"), r1,
                "Remote", EmploymentType.FULL_TIME, List.of("Figma", "Wireframing", "Prototyping"), List.of("HTML", "CSS"),
                0, 2, 380000, 620000, 1, JobStatus.PUBLISHED, future, 7);
        createJobIfAbsent("Backend Developer", "CoreStack Software", categories.get("software-development"), r2,
                "Hyderabad", EmploymentType.FULL_TIME, List.of("Java", "Spring Boot", "Spring Security", "REST API"), List.of("MongoDB", "Maven"),
                1, 3, 550000, 900000, 2, JobStatus.PUBLISHED, future, 8);
        createJobIfAbsent("Frontend Developer Intern", "WebSpark Studio", categories.get("web-development"), r1,
                "Coimbatore", EmploymentType.INTERNSHIP, List.of("HTML", "CSS", "JavaScript", "React"), List.of("Tailwind CSS", "Git"),
                0, 1, 120000, 180000, 4, JobStatus.PUBLISHED, future, 9);
        createJobIfAbsent("Machine Learning Intern", "VectorMind Research", categories.get("data-science"), r2,
                "Bengaluru", EmploymentType.INTERNSHIP, List.of("Python", "Scikit-learn", "Pandas", "NLP"), List.of("spaCy", "NumPy"),
                0, 1, 150000, 240000, 2, JobStatus.PUBLISHED, future, 10);
        createJobIfAbsent("Cloud Support Engineer", "SkyNet Hosting", categories.get("cloud-computing"), r3,
                "Mumbai", EmploymentType.CONTRACT, List.of("AWS", "Linux", "Troubleshooting"), List.of("Docker", "Network Security"),
                0, 2, 360000, 560000, 2, JobStatus.PUBLISHED, future, 11);
        createJobIfAbsent("QA Automation Engineer", "VerifyFlow Tech", categories.get("software-testing"), r3,
                "Pune", EmploymentType.FULL_TIME, List.of("Playwright", "JavaScript", "API Testing", "Postman"), List.of("CI/CD", "Git"),
                1, 3, 460000, 720000, 2, JobStatus.PUBLISHED, future, 12);
        createJobIfAbsent("MongoDB Developer", "DocStore Systems", categories.get("software-development"), r1,
                "Chennai", EmploymentType.FULL_TIME, List.of("MongoDB", "Node.js", "REST API"), List.of("Docker"),
                1, 3, 500000, 800000, 1, JobStatus.DRAFT, future, 13);
        createJobIfAbsent("Technical Support Engineer", "HelpDesk Pro", categories.get("it-support"), r3,
                "Kochi", EmploymentType.PART_TIME, List.of("Troubleshooting", "Linux", "Network Security"), List.of("SQL"),
                0, 1, 200000, 320000, 2, JobStatus.CLOSED, future, 14);
        createJobIfAbsent("Full Stack Developer Intern", "LaunchPad Labs", categories.get("web-development"), r2,
                "Remote", EmploymentType.INTERNSHIP, List.of("Java", "React", "MongoDB"), List.of("Git"),
                0, 1, 120000, 180000, 2, JobStatus.PUBLISHED, expired, 15);
    }

    private void seedResumes() {
        if (resumeRepository.count() >= 20) return;

        List<User> candidates = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.CANDIDATE)
                .toList();

        int created = (int) resumeRepository.count();
        for (int i = 0; i < candidates.size() && created < 20; i++) {
            User c = candidates.get(i);
            if (!resumeRepository.findByOwnerUserIdAndDeletedFalseOrderByCreatedAtDesc(c.getId()).isEmpty()) {
                continue;
            }
            byte[] pdfBytes = ("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n% Synthetic academic resume for "
                    + c.getFullName() + "\n").getBytes(StandardCharsets.UTF_8);
            var stored = fileStorageService.storeSyntheticBytes(pdfBytes, "pdf");

            Instant now = Instant.now();
            Resume r = new Resume();
            r.setOwnerUserId(c.getId());
            r.setUploadedByUserId(c.getId());
            r.setAuthorizedByCandidate(true);
            r.setTitle(c.getFullName() + " Resume");
            r.setOriginalFileName(c.getFullName().toLowerCase().replace(" ", "_") + "_resume.pdf");
            r.setStoredFileReference(stored.storedFileName());
            r.setContentType(stored.contentType());
            r.setFileSize(stored.size());
            r.setChecksum(stored.checksum());
            r.setVersion(1);
            r.setDefault(true);
            r.setProcessingStatus(ResumeProcessingStatus.NOT_ANALYZED);
            r.setCreatedAt(now);
            r.setUpdatedAt(now);
            resumeRepository.save(r);
            created++;
        }

        // Top up to 20 synthetic resumes with extra versions for first 5 candidates
        for (int i = 0; i < candidates.size() && created < 20; i++) {
            User c = candidates.get(i);
            byte[] pdfBytes = ("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n% Updated synthetic resume v2 for "
                    + c.getFullName() + "\n").getBytes(StandardCharsets.UTF_8);
            var stored = fileStorageService.storeSyntheticBytes(pdfBytes, "pdf");
            Instant now = Instant.now();
            Resume r = new Resume();
            r.setOwnerUserId(c.getId());
            r.setUploadedByUserId(c.getId());
            r.setAuthorizedByCandidate(true);
            r.setTitle(c.getFullName() + " Resume (v2)");
            r.setOriginalFileName(c.getFullName().toLowerCase().replace(" ", "_") + "_resume_v2.pdf");
            r.setStoredFileReference(stored.storedFileName());
            r.setContentType(stored.contentType());
            r.setFileSize(stored.size());
            r.setChecksum(stored.checksum());
            r.setVersion(2);
            r.setDefault(false);
            r.setProcessingStatus(ResumeProcessingStatus.NOT_ANALYZED);
            r.setCreatedAt(now);
            r.setUpdatedAt(now);
            resumeRepository.save(r);
            created++;
        }
    }

    private void seedApplicationsAndWorkflows() {
        if (applicationRepository.count() >= 25) return;

        List<User> candidates = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.CANDIDATE)
                .toList();
        List<Job> publishedJobs = jobRepository.findAll().stream()
                .filter(j -> j.getStatus() == JobStatus.PUBLISHED
                        && j.getApplicationDeadline() != null
                        && !j.getApplicationDeadline().isBefore(LocalDate.now()))
                .toList();

        if (candidates.isEmpty() || publishedJobs.isEmpty()) return;

        ApplicationStatus[] statuses = {
                ApplicationStatus.APPLIED,
                ApplicationStatus.UNDER_REVIEW,
                ApplicationStatus.SHORTLISTED,
                ApplicationStatus.INTERVIEW_SCHEDULED,
                ApplicationStatus.INTERVIEW_COMPLETED,
                ApplicationStatus.SELECTED,
                ApplicationStatus.REJECTED
        };

        int appCount = (int) applicationRepository.count();
        int interviewCount = (int) interviewRepository.count();

        for (int i = 0; i < 25 && appCount < 25; i++) {
            User candidate = candidates.get(i % candidates.size());
            Job job = publishedJobs.get((i + (i / candidates.size())) % publishedJobs.size());
            if (applicationRepository.existsByCandidateIdAndJobId(candidate.getId(), job.getId())) {
                continue;
            }
            var resumes = resumeRepository.findByOwnerUserIdAndDeletedFalseOrderByCreatedAtDesc(candidate.getId());
            if (resumes.isEmpty()) continue;

            ApplicationStatus targetStatus = statuses[i % statuses.length];
            Instant appliedAt = Instant.now().minus(12 - (i % 10), ChronoUnit.DAYS);

            Application app = new Application();
            app.setCandidateId(candidate.getId());
            app.setJobId(job.getId());
            app.setRecruiterId(job.getRecruiterId());
            app.setSubmittedResumeId(resumes.get(0).getId());
            app.setSubmittedResumeFileName(resumes.get(0).getOriginalFileName());
            app.setCoverLetter("I am excited to apply for the " + job.getTitle() + " role at " + job.getCompanyName() + ".");
            app.setStatus(targetStatus);
            if (targetStatus == ApplicationStatus.SHORTLISTED || targetStatus == ApplicationStatus.INTERVIEW_SCHEDULED
                    || targetStatus == ApplicationStatus.INTERVIEW_COMPLETED || targetStatus == ApplicationStatus.SELECTED) {
                app.setShortlistReason("Relevant technical skills documented in resume.");
                app.setShortlistedAt(appliedAt.plus(1, ChronoUnit.DAYS));
                app.setShortlistedBy("Recruiter");
            }
            if (targetStatus == ApplicationStatus.SELECTED || targetStatus == ApplicationStatus.REJECTED) {
                app.setFinalDecisionReason("Reviewed by hiring team after structured evaluation.");
            }
            app.setAppliedAt(appliedAt);
            app.setUpdatedAt(appliedAt.plus(2, ChronoUnit.DAYS));
            Application saved = applicationRepository.save(app);
            appCount++;

            ApplicationHistory h = new ApplicationHistory();
            h.setApplicationId(saved.getId());
            h.setPreviousStatus(null);
            h.setNewStatus(ApplicationStatus.APPLIED);
            h.setChangedByUserId(candidate.getId());
            h.setChangedByName(candidate.getFullName());
            h.setReason("Application submitted");
            h.setChangedAt(appliedAt);
            historyRepository.save(h);

            if (targetStatus != ApplicationStatus.APPLIED) {
                ApplicationHistory h2 = new ApplicationHistory();
                h2.setApplicationId(saved.getId());
                h2.setPreviousStatus(ApplicationStatus.APPLIED);
                h2.setNewStatus(targetStatus);
                h2.setChangedByUserId(job.getRecruiterId());
                h2.setChangedByName("Recruiter");
                h2.setReason("Workflow progression");
                h2.setChangedAt(appliedAt.plus(2, ChronoUnit.DAYS));
                historyRepository.save(h2);
            }

            if (interviewCount < 8 && (targetStatus == ApplicationStatus.INTERVIEW_SCHEDULED
                    || targetStatus == ApplicationStatus.INTERVIEW_COMPLETED
                    || targetStatus == ApplicationStatus.SELECTED)) {
                Interview interview = new Interview();
                interview.setApplicationId(saved.getId());
                interview.setCandidateId(candidate.getId());
                interview.setRecruiterId(job.getRecruiterId());
                interview.setJobId(job.getId());
                interview.setTitle("Technical Interview — " + job.getTitle());
                interview.setScheduledAt(targetStatus == ApplicationStatus.INTERVIEW_SCHEDULED
                        ? Instant.now().plus(2 + interviewCount, ChronoUnit.DAYS)
                        : Instant.now().minus(2 + interviewCount, ChronoUnit.DAYS));
                interview.setDurationMinutes(45);
                interview.setMode(InterviewMode.ONLINE);
                interview.setMeetingInformation("https://meet.example.test/talentiq-" + (interviewCount + 1));
                interview.setCandidateInstructions("Join 5 minutes early with your project portfolio ready.");
                interview.setStatus(targetStatus == ApplicationStatus.INTERVIEW_SCHEDULED
                        ? InterviewStatus.SCHEDULED
                        : InterviewStatus.COMPLETED);
                interview.setCreatedAt(appliedAt.plus(1, ChronoUnit.DAYS));
                interview.setUpdatedAt(Instant.now());
                interviewRepository.save(interview);
                interviewCount++;
            }
        }
    }

    private void seedSavedJobs() {
        if (savedJobRepository.count() >= 5) return;
        User c = userRepository.findByEmailIgnoreCase("candidate@talentiq.test").orElse(null);
        if (c == null) return;
        jobRepository.findAll().stream()
                .filter(j -> j.getStatus() == JobStatus.PUBLISHED)
                .limit(3)
                .forEach(j -> {
                    if (!savedJobRepository.existsByCandidateIdAndJobId(c.getId(), j.getId())) {
                        SavedJob s = new SavedJob();
                        s.setCandidateId(c.getId());
                        s.setJobId(j.getId());
                        s.setSavedAt(Instant.now());
                        savedJobRepository.save(s);
                    }
                });
    }

    private void seedNotifications() {
        long existing = notificationRepository.count();
        if (existing >= 30) return;

        List<User> users = userRepository.findAll();
        if (users.isEmpty()) return;
        for (int i = (int) existing; i < 30; i++) {
            User target = users.get(i % users.size());
            Notification n = new Notification();
            n.setUserId(target.getId());
            n.setType("SYSTEM_UPDATE");
            n.setTitle("Welcome to TalentIQ AI");
            n.setMessage("Your portal is ready. Check recent applications and upcoming updates.");
            n.setRead(i % 3 == 0);
            n.setCreatedAt(Instant.now().minus(i, ChronoUnit.HOURS));
            notificationRepository.save(n);
        }
    }

    private void seedActivityLogs() {
        if (activityLogRepository.count() > 0) return;
        ActivityLog logEntry = new ActivityLog();
        logEntry.setActorRole("SYSTEM");
        logEntry.setAction("SEEDER_EXECUTED");
        logEntry.setEntityType("DATABASE");
        logEntry.setDetails("Phase 03 development dataset initialized idempotently.");
        logEntry.setCreatedAt(Instant.now());
        activityLogRepository.save(logEntry);
    }

    private void createJobIfAbsent(
            String title, String companyName, JobCategory category, String recruiterId,
            String location, EmploymentType employmentType, List<String> requiredSkills,
            List<String> preferredSkills, int minExp, int maxExp, int salaryMin, int salaryMax,
            int vacancies, JobStatus status, LocalDate deadline, int daysAgo
    ) {
        if (jobRepository.findByTitleIgnoreCaseAndCompanyNameIgnoreCase(title, companyName).isPresent()) {
            return;
        }
        Instant now = Instant.now();
        Job job = new Job();
        job.setTitle(title);
        job.setCompanyName(companyName);
        if (category != null) {
            job.setCategoryId(category.getId());
            job.setCategoryName(category.getName());
        }
        job.setRecruiterId(recruiterId);
        job.setLocation(location);
        job.setEmploymentType(employmentType);
        job.setSummary("Join " + companyName + " as a " + title + " working with modern tools and a collaborative engineering team.");
        job.setDescription("We are looking for a motivated " + title + " to join " + companyName + " in " + location
                + ". You will collaborate with cross-functional teams to design, build, test, and maintain reliable software solutions "
                + "using " + String.join(", ", requiredSkills) + ".");
        job.setResponsibilities(List.of(
                "Design and implement clean, maintainable features aligned with team standards.",
                "Collaborate with developers, designers, and stakeholders during sprint reviews.",
                "Write unit tests and participate in peer code reviews.",
                "Document APIs, workflows, and technical decisions clearly."
        ));
        job.setRequiredSkills(requiredSkills);
        job.setPreferredSkills(preferredSkills);
        job.setEducationQualification("B.E. / B.Tech / MCA / B.Sc in Computer Science or related field");
        job.setMinimumExperience(minExp);
        job.setMaximumExperience(maxExp);
        job.setSalaryMin(salaryMin);
        job.setSalaryMax(salaryMax);
        job.setSalaryCurrency("INR");
        job.setBenefits(List.of("Flexible work schedule", "Learning & certification support", "Mentorship program"));
        job.setVacancies(vacancies);
        job.setStatus(status);
        job.setPublishedAt(status == JobStatus.PUBLISHED ? now.minus(daysAgo, ChronoUnit.DAYS) : null);
        job.setApplicationDeadline(deadline);
        job.setCreatedAt(now.minus(daysAgo + 1, ChronoUnit.DAYS));
        job.setUpdatedAt(now);
        jobRepository.save(job);
    }
}
