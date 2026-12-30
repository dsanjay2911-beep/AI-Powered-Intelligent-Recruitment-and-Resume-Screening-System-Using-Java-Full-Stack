package com.talentiq.repository;

import com.talentiq.model.AccountStatus;
import com.talentiq.model.Role;
import com.talentiq.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    long countByRole(Role role);
    long countByRoleAndStatus(Role role, AccountStatus status);
}
