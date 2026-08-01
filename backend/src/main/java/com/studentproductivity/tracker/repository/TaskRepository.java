package com.studentproductivity.tracker.repository;

import com.studentproductivity.tracker.entity.Task;
import com.studentproductivity.tracker.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByUserOrderByDeadlineAsc(User user);

    Optional<Task> findByIdAndUser(Long id, User user);

    long countByUserAndCompletedAtBetween(User user, LocalDateTime start, LocalDateTime end);
}
