package com.studentproductivity.tracker.controller;

import com.studentproductivity.tracker.dto.AnalyticsResponse;
import com.studentproductivity.tracker.dto.TaskRequest;
import com.studentproductivity.tracker.entity.Task;
import com.studentproductivity.tracker.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping
public class TaskController {

    private static final String USER_ID_HEADER = "X-User-Id";
    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping("/tasks")
    public ResponseEntity<List<Task>> getTasks(@RequestHeader(USER_ID_HEADER) Long userId) {
        return ResponseEntity.ok(taskService.getTasks(userId));
    }

    @PostMapping("/tasks")
    public ResponseEntity<Task> createTask(@RequestHeader(USER_ID_HEADER) Long userId,
                                           @Valid @RequestBody TaskRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(taskService.createTask(userId, request));
    }

    @PutMapping("/tasks/{id}")
    public ResponseEntity<Task> updateTask(@RequestHeader(USER_ID_HEADER) Long userId,
                                           @PathVariable Long id,
                                           @Valid @RequestBody TaskRequest request) {
        return ResponseEntity.ok(taskService.updateTask(userId, id, request));
    }

    @DeleteMapping("/tasks/{id}")
    public ResponseEntity<Map<String, String>> deleteTask(@RequestHeader(USER_ID_HEADER) Long userId,
                                                          @PathVariable Long id) {
        taskService.deleteTask(userId, id);
        return ResponseEntity.ok(Map.of("message", "Task deleted successfully"));
    }

    @GetMapping("/analytics")
    public ResponseEntity<AnalyticsResponse> getAnalytics(@RequestHeader(USER_ID_HEADER) Long userId) {
        return ResponseEntity.ok(taskService.getAnalytics(userId));
    }
}
