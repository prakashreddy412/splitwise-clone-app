package com.splitwise.repository;

import com.splitwise.model.Group;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GroupRepository extends JpaRepository<Group, Long> {

    // For checking if memberIds contains a userId, use the JPA convention for ElementCollection
    List<Group> findByMemberIdsContaining(Long userId);

    List<Group> findByCreatedBy(Long userId);

    List<Group> findByIdIn(List<Long> groupIds);
}
