package com.studentproductivity.tracker.service;

import com.studentproductivity.tracker.dto.AnalyticsResponse;
import com.studentproductivity.tracker.dto.TaskRequest;
import com.studentproductivity.tracker.entity.Task;
import com.studentproductivity.tracker.entity.TaskStatus;
import com.studentproductivity.tracker.entity.User;
import com.studentproductivity.tracker.exception.ApiException;
import com.studentproductivity.tracker.repository.TaskRepository;
import com.studentproductivity.tracker.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    public List<Task> getTasks(Long userId) {
        return taskRepository.findByUserOrderByDeadlineAsc(getUser(userId));
    }

    public Task createTask(Long userId, TaskRequest request) {
        Task task = new Task();
        task.setUser(getUser(userId));
        applyTaskFields(task, request);
        return taskRepository.save(task);
    }

    public Task updateTask(Long userId, Long taskId, TaskRequest request) {
        User user = getUser(userId);
        Task task = taskRepository.findByIdAndUser(taskId, user)
                .orElseThrow(() -> new ApiException("Task not found", HttpStatus.NOT_FOUND));

        TaskStatus oldStatus = task.getStatus();
        applyTaskFields(task, request);

        if (oldStatus != TaskStatus.COMPLETED && task.getStatus() == TaskStatus.COMPLETED) {
            task.setCompletedAt(LocalDateTime.now());
        } else if (task.getStatus() == TaskStatus.PENDING) {
            task.setCompletedAt(null);
        }

        return taskRepository.save(task);
    }

    public void deleteTask(Long userId, Long taskId) {
        User user = getUser(userId);
        Task task = taskRepository.findByIdAndUser(taskId, user)
                .orElseThrow(() -> new ApiException("Task not found", HttpStatus.NOT_FOUND));
        taskRepository.delete(task);
    }

    public AnalyticsResponse getAnalytics(Long userId) {
        User user = getUser(userId);
        List<Task> tasks = taskRepository.findByUserOrderByDeadlineAsc(user);
        long total = tasks.size();
        long completed = tasks.stream().filter(task -> task.getStatus() == TaskStatus.COMPLETED).count();
        long pending = total - completed;
        int completionPercentage = total == 0 ? 0 : (int) Math.round((completed * 100.0) / total);

        LocalDate today = LocalDate.now();
        long completedToday = taskRepository.countByUserAndCompletedAtBetween(
                user,
                today.atStartOfDay(),
                today.plusDays(1).atStartOfDay()
        );

        // Basic score combines overall progress and today's completed task momentum.
        int dailyMomentum = (int) Math.min(40, completedToday * 10);
        int productivityScore = Math.min(100, (int) Math.round(completionPercentage * 0.6) + dailyMomentum);

        return new AnalyticsResponse(total, completed, pending, completedToday, completionPercentage, productivityScore);
    }

    private void applyTaskFields(Task task, TaskRequest request) {
        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        task.setDeadline(request.getDeadline());
        task.setPriority(request.getPriority() == null || request.getPriority().isBlank() ? "Medium" : request.getPriority());
        task.setStatus(request.getStatus() == null ? TaskStatus.PENDING : request.getStatus());

        if (task.getStatus() == TaskStatus.COMPLETED && task.getCompletedAt() == null) {
            task.setCompletedAt(LocalDateTime.now());
        }
    }

    private User getUser(Long userId) {
        if (userId == null) {
            throw new ApiException("User id is required", HttpStatus.BAD_REQUEST);
        }

        return userRepository.findById(userId)
                .orElseThrow(() -> new ApiException("User not found", HttpStatus.NOT_FOUND));
    }
}
