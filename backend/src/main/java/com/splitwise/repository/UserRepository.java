package com.splitwise.repository;

import com.splitwise.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    List<User> findByIdIn(List<Long> userIds);

    List<User> findByEmailContainingIgnoreCase(String email);

    Optional<User> findById(Long id);
}
