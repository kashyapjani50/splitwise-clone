package com.splitwise.repository;

import com.splitwise.entity.Group;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GroupRepository extends JpaRepository<Group, Long> {

    @Query("SELECT g FROM Group g JOIN g.members gm WHERE gm.user.id = :userId ORDER BY g.createdAt DESC")
    List<Group> findByMemberId(Long userId);

    @Query("SELECT COUNT(e) FROM Expense e WHERE e.group.id = :groupId")
    Integer countExpensesByGroupId(Long groupId);
}
