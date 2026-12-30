package com.talentiq.seeder;

import com.talentiq.model.*;
import com.talentiq.repository.*;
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
 * Idempotent seeder for College & University Master Data Management.
 * Uses only factual public Tamil Nadu institution names and official directory links.
 * Leaves AISHE codes blank where not independently verified; never invents accreditation data.
 */
@Component
@Order(30)
public class CollegeMasterSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(CollegeMasterSeeder.class);

    private final UniversityRepository universityRepository;
    private final CollegeRepository collegeRepository;
    private final CourseMasterRepository courseRepository;
    private final CollegeRequestRepository collegeRequestRepository;
    private final CollegeImportHistoryRepository importHistoryRepository;
    private final UserRepository userRepository;

    public CollegeMasterSeeder(
            UniversityRepository universityRepository,
            CollegeRepository collegeRepository,
            CourseMasterRepository courseRepository,
            CollegeRequestRepository collegeRequestRepository,
            CollegeImportHistoryRepository importHistoryRepository,
            UserRepository userRepository
    ) {
        this.universityRepository = universityRepository;
        this.collegeRepository = collegeRepository;
        this.courseRepository = courseRepository;
        this.collegeRequestRepository = collegeRequestRepository;
        this.importHistoryRepository = importHistoryRepository;
        this.userRepository = userRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        Instant now = Instant.now();
        LocalDate verifiedDate = LocalDate.now();

        seedUniversities(now, verifiedDate);
        seedCourses(now);
        seedColleges(now, verifiedDate);
        seedSampleRequest(now);
        seedSampleImportHistory(now);

        log.info("CollegeMasterSeeder completed idempotently.");
    }

    private void seedUniversities(Instant now, LocalDate verifiedDate) {
        if (universityRepository.count() > 0) return;
        universityRepository.saveAll(List.of(
                makeUni("Anna University", "AU", "STATE", "Tamil Nadu", "Chennai", "https://www.annauniv.edu", "https://www.annauniv.edu/cai/index.php", now, verifiedDate),
                makeUni("University of Madras", "UNOM", "STATE", "Tamil Nadu", "Chennai", "https://www.unom.ac.in", "https://dashboard.aishe.gov.in/hedirectory", now, verifiedDate),
                makeUni("Madurai Kamaraj University", "MKU", "STATE", "Tamil Nadu", "Madurai", "https://mkuniversity.ac.in", "https://dashboard.aishe.gov.in/hedirectory", now, verifiedDate),
                makeUni("Bharathiar University", "BU", "STATE", "Tamil Nadu", "Coimbatore", "https://b-u.ac.in", "https://dashboard.aishe.gov.in/hedirectory", now, verifiedDate)
        ));
    }

    private University makeUni(String name, String code, String type, String state, String city, String website, String sourceUrl, Instant now, LocalDate verifiedDate) {
        University u = new University();
        u.setName(name);
        u.setShortCode(code);
        u.setType(type);
        u.setState(state);
        u.setCity(city);
        u.setWebsite(website);
        u.setSource("Official Directory Reference (Academic Demo)");
        u.setSourceUrl(sourceUrl);
        u.setLastVerifiedDate(verifiedDate);
        u.setVerificationStatus("VERIFIED");
        u.setActive(true);
        u.setCreatedAt(now);
        u.setUpdatedAt(now);
        return u;
    }

    private void seedCourses(Instant now) {
        if (courseRepository.count() > 0) return;
        List<Object[]> items = List.of(
                new Object[]{"B.E. Computer Science and Engineering", "BE-CSE", "BACHELOR", "Engineering", 4},
                new Object[]{"B.Tech Information Technology", "BTECH-IT", "BACHELOR", "Engineering", 4},
                new Object[]{"B.E. Electronics and Communication Engineering", "BE-ECE", "BACHELOR", "Engineering", 4},
                new Object[]{"B.Tech Artificial Intelligence and Data Science", "BTECH-AIDS", "BACHELOR", "Data & AI", 4},
                new Object[]{"M.C.A. Master of Computer Applications", "MCA", "MASTER", "Engineering", 2},
                new Object[]{"M.E. Computer Science and Engineering", "ME-CSE", "MASTER", "Engineering", 2},
                new Object[]{"B.Sc. Computer Science", "BSC-CS", "BACHELOR", "Data & AI", 3}
        );
        for (Object[] item : items) {
            CourseMaster c = new CourseMaster();
            c.setName((String) item[0]);
            c.setShortCode((String) item[1]);
            c.setQualificationLevel((String) item[2]);
            c.setDepartmentName((String) item[3]);
            c.setDurationYears((Integer) item[4]);
            c.setActive(true);
            c.setCreatedAt(now);
            c.setUpdatedAt(now);
            courseRepository.save(c);
        }
    }

    private void seedColleges(Instant now, LocalDate verifiedDate) {
        if (collegeRepository.count() > 0) return;
        University au = universityRepository.findByNameIgnoreCase("Anna University").orElse(null);
        String auId = au != null ? au.getId() : null;

        List<String> stdCourses = List.of("BE-CSE", "BTECH-IT", "BE-ECE", "MCA");
        collegeRepository.saveAll(List.of(
                makeCollege("College of Engineering, Guindy (CEG)", "0001", "UNIVERSITY_CAMPUS", auId, "Anna University", true, "Tamil Nadu", "Chennai", "Chennai", "https://ceg.annauniv.edu", "https://www.annauniv.edu/cai/index.php", stdCourses, now, verifiedDate),
                makeCollege("Madras Institute of Technology (MIT)", "0004", "UNIVERSITY_CAMPUS", auId, "Anna University", true, "Tamil Nadu", "Chengalpattu", "Chromepet", "https://www.mitindia.edu", "https://www.annauniv.edu/cai/index.php", stdCourses, now, verifiedDate),
                makeCollege("PSG College of Technology", "2006", "AIDED", auId, "Anna University", true, "Tamil Nadu", "Coimbatore", "Coimbatore", "https://www.psgtech.edu", "https://www.annauniv.edu/cai/index.php", List.of("BE-CSE", "BTECH-IT", "BTECH-AIDS", "MCA"), now, verifiedDate),
                makeCollege("Thiagarajar College of Engineering", "5008", "AIDED", auId, "Anna University", true, "Tamil Nadu", "Madurai", "Madurai", "https://www.tce.edu", "https://www.annauniv.edu/cai/index.php", stdCourses, now, verifiedDate),
                makeCollege("Government College of Technology, Coimbatore", "2005", "GOVERNMENT", auId, "Anna University", true, "Tamil Nadu", "Coimbatore", "Coimbatore", "https://gct.ac.in", "https://www.annauniv.edu/cai/index.php", stdCourses, now, verifiedDate),
                makeCollege("SSN College of Engineering", "1315", "SELF_FINANCING", auId, "Anna University", true, "Tamil Nadu", "Chengalpattu", "Kalavakkam", "https://www.ssn.edu.in", "https://www.annauniv.edu/cai/index.php", List.of("BE-CSE", "BTECH-IT", "BTECH-AIDS", "ME-CSE"), now, verifiedDate)
        ));
    }

    private College makeCollege(
            String name, String code, String type, String uniId, String uniName,
            boolean autonomous, String state, String district, String city,
            String website, String sourceUrl, List<String> courses, Instant now, LocalDate verifiedDate
    ) {
        College c = new College();
        c.setName(name);
        c.setOfficialCode(code);
        c.setAisheCode(""); // Left blank — populate only when verified from official AISHE record
        c.setCollegeType(type);
        c.setUniversityId(uniId);
        c.setUniversityName(uniName);
        c.setAutonomous(autonomous);
        c.setState(state);
        c.setDistrict(district);
        c.setCity(city);
        c.setAddress(city + ", " + district + ", " + state);
        c.setPostalCode("");
        c.setWebsite(website);
        c.setPublicContact("");
        c.setCourses(courses);
        c.setVerificationStatus("VERIFIED");
        c.setActive(true);
        c.setSource("Anna University / AISHE Official Reference (Academic Demo)");
        c.setSourceUrl(sourceUrl);
        c.setLastVerifiedDate(verifiedDate);
        c.setCreatedAt(now);
        c.setUpdatedAt(now);
        return c;
    }

    private void seedSampleRequest(Instant now) {
        if (collegeRequestRepository.count() > 0) return;
        User cand = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.CANDIDATE)
                .findFirst().orElse(null);
        CollegeRequest req = new CollegeRequest();
        req.setRequestedByUserId(cand != null ? cand.getId() : "demo-candidate");
        req.setRequestedByName(cand != null ? cand.getFullName() : "Demo Candidate");
        req.setRequestedByEmail(cand != null ? cand.getEmail() : "candidate@talentiq.test");
        req.setCollegeName("Government College of Engineering, Salem");
        req.setOfficialCode("2615");
        req.setUniversityName("Anna University");
        req.setState("Tamil Nadu");
        req.setDistrict("Salem");
        req.setCity("Salem");
        req.setWebsite("https://gcesalem.edu.in");
        req.setNotes("Sample academic demonstration request pending admin verification.");
        req.setStatus("PENDING");
        req.setCreatedAt(now);
        req.setUpdatedAt(now);
        collegeRequestRepository.save(req);
    }

    private void seedSampleImportHistory(Instant now) {
        if (importHistoryRepository.count() > 0) return;
        CollegeImportHistory h = new CollegeImportHistory();
        h.setFileName("tn_colleges_initial_seed.csv");
        h.setImportedByUserId("system");
        h.setImportedByEmail("admin@talentiq.test");
        h.setTotalRows(6);
        h.setImportedCount(6);
        h.setSkippedDuplicateCount(0);
        h.setErrorCount(0);
        h.setStatus("COMPLETED");
        h.setImportedAt(now);
        importHistoryRepository.save(h);
    }
}
