package com.talentiq.seeder;

import com.talentiq.model.*;
import com.talentiq.repository.*;
import com.talentiq.service.ActivityLogService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/**
 * Idempotent seeder for expanded 30-module Admin Portal collections.
 * Never deletes or overwrites existing records and never seeds fake AI scores.
 */
@Component
@Order(20)
public class EnterpriseAdminSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(EnterpriseAdminSeeder.class);

    private final OrganizationRepository organizationRepository;
    private final VerificationRequestRepository verificationRequestRepository;
    private final OfferRepository offerRepository;
    private final AnnouncementRepository announcementRepository;
    private final DepartmentRepository departmentRepository;
    private final EmploymentTypeRepository employmentTypeRepository;
    private final QualificationRepository qualificationRepository;
    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final ActivityLogRepository activityLogRepository;
    private final ActivityLogService activityLogService;

    public EnterpriseAdminSeeder(
            OrganizationRepository organizationRepository,
            VerificationRequestRepository verificationRequestRepository,
            OfferRepository offerRepository,
            AnnouncementRepository announcementRepository,
            DepartmentRepository departmentRepository,
            EmploymentTypeRepository employmentTypeRepository,
            QualificationRepository qualificationRepository,
            UserRepository userRepository,
            ApplicationRepository applicationRepository,
            JobRepository jobRepository,
            ActivityLogRepository activityLogRepository,
            ActivityLogService activityLogService
    ) {
        this.organizationRepository = organizationRepository;
        this.verificationRequestRepository = verificationRequestRepository;
        this.offerRepository = offerRepository;
        this.announcementRepository = announcementRepository;
        this.departmentRepository = departmentRepository;
        this.employmentTypeRepository = employmentTypeRepository;
        this.qualificationRepository = qualificationRepository;
        this.userRepository = userRepository;
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.activityLogRepository = activityLogRepository;
        this.activityLogService = activityLogService;
    }

    @Override
    public void run(ApplicationArguments args) {
        Instant now = Instant.now();
        String adminId = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.ADMIN)
                .map(User::getId)
                .findFirst()
                .orElse("system");

        seedOrganizations(adminId, now);
        seedDepartments(now);
        seedEmploymentTypes(now);
        seedQualifications(now);
        seedAnnouncements(adminId, now);
        seedVerifications(now);
        seedOffers(now);
        seedBaselineAuditLogs(adminId);

        log.info("EnterpriseAdminSeeder completed idempotently.");
    }

    private void seedOrganizations(String adminId, Instant now) {
        if (organizationRepository.count() > 0) return;
        List<Organization> orgs = List.of(
                makeOrg("TalentIQ Technologies", "Enterprise Software & AI", "https://talentiq.example", "Bengaluru, India", "250-500", "VERIFIED", adminId, now),
                makeOrg("NovaCloud Systems", "Cloud Infrastructure", "https://novacloud.example", "Hyderabad, India", "100-250", "VERIFIED", adminId, now),
                makeOrg("ByteCraft Labs", "Product Engineering", "https://bytecraft.example", "Pune, India", "50-100", "PENDING", adminId, now),
                makeOrg("DataPulse Analytics", "Data & Analytics", "https://datapulse.example", "Chennai, India", "100-250", "VERIFIED", adminId, now)
        );
        organizationRepository.saveAll(orgs);
    }

    private Organization makeOrg(String name, String industry, String website, String location, String size, String status, String adminId, Instant now) {
        Organization o = new Organization();
        o.setName(name);
        o.setIndustry(industry);
        o.setWebsite(website);
        o.setLocation(location);
        o.setSize(size);
        o.setDescription(name + " — synthetic academic demonstration organization.");
        o.setContactEmail("hr@" + name.toLowerCase().replaceAll("[^a-z]", "") + ".example");
        o.setVerificationStatus(status);
        o.setActive(true);
        o.setCreatedByUserId(adminId);
        o.setCreatedAt(now);
        o.setUpdatedAt(now);
        return o;
    }

    private void seedDepartments(Instant now) {
        if (departmentRepository.count() > 0) return;
        List<String[]> items = List.of(
                new String[]{"Engineering", "ENG", "Software architecture, backend, frontend and DevOps"},
                new String[]{"Data & AI", "DAI", "Machine learning, NLP, analytics and data pipelines"},
                new String[]{"Product & Design", "PRD", "Product management, UX research and UI design"},
                new String[]{"Quality Assurance", "QA", "Automated testing, security and reliability"},
                new String[]{"Cloud & Infrastructure", "INF", "Cloud operations, SRE and platform tooling"},
                new String[]{"IT Support & Security", "SEC", "Cybersecurity, compliance and enterprise IT"}
        );
        for (String[] item : items) {
            Department d = new Department();
            d.setName(item[0]);
            d.setCode(item[1]);
            d.setDescription(item[2]);
            d.setActive(true);
            d.setCreatedAt(now);
            d.setUpdatedAt(now);
            departmentRepository.save(d);
        }
    }

    private void seedEmploymentTypes(Instant now) {
        if (employmentTypeRepository.count() > 0) return;
        List<String[]> items = List.of(
                new String[]{"Full-Time", "FULL_TIME", "Standard permanent full-time role"},
                new String[]{"Part-Time", "PART_TIME", "Flexible reduced-hour engagement"},
                new String[]{"Internship", "INTERNSHIP", "Academic or early-career internship"},
                new String[]{"Contract", "CONTRACT", "Fixed-term specialist contract"},
                new String[]{"Remote", "REMOTE", "Fully distributed remote opportunity"}
        );
        for (String[] item : items) {
            EmploymentTypeMaster e = new EmploymentTypeMaster();
            e.setName(item[0]);
            e.setCode(item[1]);
            e.setDescription(item[2]);
            e.setActive(true);
            e.setCreatedAt(now);
            e.setUpdatedAt(now);
            employmentTypeRepository.save(e);
        }
    }

    private void seedQualifications(Instant now) {
        if (qualificationRepository.count() > 0) return;
        List<String[]> items = List.of(
                new String[]{"B.Tech / B.E. Computer Science", "BACHELOR", "Undergraduate engineering degree in CS/IT"},
                new String[]{"MCA (Master of Computer Applications)", "MASTER", "Postgraduate degree in software applications"},
                new String[]{"M.Tech Data Science / AI", "MASTER", "Postgraduate specialization in ML and AI"},
                new String[]{"B.Sc. Information Technology", "BACHELOR", "Undergraduate IT degree"},
                new String[]{"Diploma in Software Engineering", "DIPLOMA", "Technical software engineering diploma"}
        );
        for (String[] item : items) {
            QualificationMaster q = new QualificationMaster();
            q.setName(item[0]);
            q.setLevel(item[1]);
            q.setDescription(item[2]);
            q.setActive(true);
            q.setCreatedAt(now);
            q.setUpdatedAt(now);
            qualificationRepository.save(q);
        }
    }

    private void seedAnnouncements(String adminId, Instant now) {
        if (announcementRepository.count() > 0) return;
        Announcement a1 = new Announcement();
        a1.setTitle("Welcome to TalentIQ AI Enterprise Portal");
        a1.setMessage("All hiring decisions remain human-reviewed. AI outputs provide transparent skill evidence and job-matching assistance only.");
        a1.setTargetRoles(List.of("ALL"));
        a1.setPriority("NORMAL");
        a1.setPublished(true);
        a1.setExpiresAt(LocalDate.now().plusMonths(6));
        a1.setCreatedByUserId(adminId);
        a1.setCreatedAt(now);
        a1.setUpdatedAt(now);

        Announcement a2 = new Announcement();
        a2.setTitle("Recruiter Reminder: Keep Job Skill Requirements Updated");
        a2.setMessage("Clear required and preferred skills improve semantic matching accuracy and reduce skill-gap ambiguity for candidates.");
        a2.setTargetRoles(List.of("RECRUITER"));
        a2.setPriority("HIGH");
        a2.setPublished(true);
        a2.setExpiresAt(LocalDate.now().plusMonths(3));
        a2.setCreatedByUserId(adminId);
        a2.setCreatedAt(now);
        a2.setUpdatedAt(now);

        Announcement a3 = new Announcement();
        a3.setTitle("Candidate Tip: Upload Your Latest Resume in PDF or DOCX");
        a3.setMessage("Use the AI Resume Analyzer and Skill Gap Analyzer to inspect extracted skills before applying to roles.");
        a3.setTargetRoles(List.of("CANDIDATE"));
        a3.setPriority("NORMAL");
        a3.setPublished(true);
        a3.setExpiresAt(LocalDate.now().plusMonths(3));
        a3.setCreatedByUserId(adminId);
        a3.setCreatedAt(now);
        a3.setUpdatedAt(now);

        announcementRepository.saveAll(List.of(a1, a2, a3));
    }

    private void seedVerifications(Instant now) {
        if (verificationRequestRepository.count() > 0) return;
        var recruiters = userRepository.findAll().stream().filter(u -> u.getRole() == Role.RECRUITER).toList();
        var candidates = userRepository.findAll().stream().filter(u -> u.getRole() == Role.CANDIDATE).limit(2).toList();
        for (int i = 0; i < recruiters.size(); i++) {
            User r = recruiters.get(i);
            VerificationRequest vr = new VerificationRequest();
            vr.setUserId(r.getId());
            vr.setUserRole("RECRUITER");
            vr.setOrganizationName(i == 0 ? "TalentIQ Technologies" : i == 1 ? "NovaCloud Systems" : "ByteCraft Labs");
            vr.setDocumentType("WORK_EMAIL");
            vr.setReferenceNote("Domain verification submitted for " + r.getEmail());
            vr.setStatus(i < 2 ? "APPROVED" : "PENDING");
            vr.setReviewReason(i < 2 ? "Verified domain ownership" : "");
            vr.setCreatedAt(now);
            vr.setUpdatedAt(now);
            verificationRequestRepository.save(vr);
        }
        for (User c : candidates) {
            VerificationRequest vr = new VerificationRequest();
            vr.setUserId(c.getId());
            vr.setUserRole("CANDIDATE");
            vr.setOrganizationName("Academic Institution");
            vr.setDocumentType("ACADEMIC_ID");
            vr.setReferenceNote("Student identity verification request");
            vr.setStatus("PENDING");
            vr.setCreatedAt(now);
            vr.setUpdatedAt(now);
            verificationRequestRepository.save(vr);
        }
    }

    private void seedOffers(Instant now) {
        if (offerRepository.count() > 0) return;
        var apps = applicationRepository.findAll();
        var jobs = jobRepository.findAll();
        if (apps.isEmpty() || jobs.isEmpty()) return;

        int created = 0;
        for (Application app : apps) {
            if (created >= 3) break;
            if (app.getStatus() == ApplicationStatus.SELECTED || app.getStatus() == ApplicationStatus.SHORTLISTED || app.getStatus() == ApplicationStatus.INTERVIEW_SCHEDULED || app.getStatus() == ApplicationStatus.INTERVIEW_COMPLETED) {
                Job job = jobs.stream().filter(j -> j.getId().equals(app.getJobId())).findFirst().orElse(null);
                if (job == null) continue;
                Offer offer = new Offer();
                offer.setApplicationId(app.getId());
                offer.setJobId(job.getId());
                offer.setCandidateId(app.getCandidateId());
                offer.setRecruiterId(job.getRecruiterId());
                offer.setRoleTitle(job.getTitle());
                offer.setCompanyName(job.getCompanyName());
                offer.setCompensationPackage("₹8.5 LPA – ₹12 LPA (Indicative)");
                offer.setLocation(job.getLocation());
                offer.setJoiningDate(LocalDate.now().plusDays(30 + (created * 15L)));
                offer.setExpiryDate(LocalDate.now().plusDays(14));
                offer.setStatus(app.getStatus() == ApplicationStatus.SELECTED ? "ACCEPTED" : "SENT");
                offer.setNotes("Human-reviewed academic demonstration offer record.");
                offer.setCreatedAt(now);
                offer.setUpdatedAt(now);
                offerRepository.save(offer);
                created++;
            }
        }
    }

    private void seedBaselineAuditLogs(String adminId) {
        if (activityLogRepository.count() >= 5) return;
        activityLogService.record(adminId, "ADMIN", "ADMIN_MODULES_EXPANDED", "SYSTEM", "talentiq-admin",
                "Initialized 30-module enterprise Admin control center seed data.");
        activityLogService.record(adminId, "ADMIN", "MASTER_DATA_VERIFIED", "MASTER_DATA", "catalog",
                "Verified departments, employment types, qualifications and organizations.");
        activityLogService.record(adminId, "ADMIN", "ANNOUNCEMENTS_PUBLISHED", "ANNOUNCEMENT", "platform",
                "Published initial role-targeted announcements.");
    }
}
