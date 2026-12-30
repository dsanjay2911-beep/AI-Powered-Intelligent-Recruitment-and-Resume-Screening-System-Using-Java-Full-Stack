package com.talentiq.service;

import com.talentiq.dto.EnquiryRequest;
import com.talentiq.dto.EnquiryResponse;
import com.talentiq.model.Enquiry;
import com.talentiq.repository.EnquiryRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class ContactService {

    private final EnquiryRepository enquiryRepository;

    public ContactService(EnquiryRepository enquiryRepository) {
        this.enquiryRepository = enquiryRepository;
    }

    public EnquiryResponse submitEnquiry(EnquiryRequest request) {
        Instant now = Instant.now();
        Enquiry enquiry = new Enquiry();
        enquiry.setFullName(request.fullName().trim());
        enquiry.setEmail(request.email().trim().toLowerCase());
        enquiry.setSubject(request.subject().trim());
        enquiry.setMessage(request.message().trim());
        enquiry.setStatus("NEW");
        enquiry.setCreatedAt(now);
        enquiry.setUpdatedAt(now);

        Enquiry saved = enquiryRepository.save(enquiry);
        return new EnquiryResponse(saved.getId(), saved.getStatus(), saved.getCreatedAt());
    }
}
