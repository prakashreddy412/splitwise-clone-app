package com.splitwise.repository;

import com.splitwise.model.Settlement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SettlementRepository extends JpaRepository<Settlement, Long> {

    List<Settlement> findByPayerId(Long payerId);

    List<Settlement> findByPayeeId(Long payeeId);

    // Replaces Mongo @Query with JPA-compliant method
    List<Settlement> findByPayerIdOrPayeeId(Long userId1, Long userId2);

    List<Settlement> findByGroupId(Long groupId);

    List<Settlement> findByGroupIdAndPayerId(Long groupId, Long payerId);

    List<Settlement> findByGroupIdAndPayeeId(Long groupId, Long payeeId);
}
