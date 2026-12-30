package com.talentiq.repository;

import com.talentiq.model.Offer;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface OfferRepository extends MongoRepository<Offer, String> {
    List<Offer> findByCandidateIdOrderByCreatedAtDesc(String candidateId);
    List<Offer> findByRecruiterIdOrderByCreatedAtDesc(String recruiterId);
    List<Offer> findAllByOrderByCreatedAtDesc();
    long countByStatus(String status);
    boolean existsByApplicationId(String applicationId);
}
