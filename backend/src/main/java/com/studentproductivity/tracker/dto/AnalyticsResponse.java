package com.studentproductivity.tracker.dto;

public class AnalyticsResponse {

    private long totalTasks;
    private long completedTasks;
    private long pendingTasks;
    private long tasksCompletedToday;
    private int completionPercentage;
    private int productivityScore;

    public AnalyticsResponse(long totalTasks, long completedTasks, long pendingTasks, long tasksCompletedToday,
                             int completionPercentage, int productivityScore) {
        this.totalTasks = totalTasks;
        this.completedTasks = completedTasks;
        this.pendingTasks = pendingTasks;
        this.tasksCompletedToday = tasksCompletedToday;
        this.completionPercentage = completionPercentage;
        this.productivityScore = productivityScore;
    }

    public long getTotalTasks() {
        return totalTasks;
    }

    public long getCompletedTasks() {
        return completedTasks;
    }

    public long getPendingTasks() {
        return pendingTasks;
    }

    public long getTasksCompletedToday() {
        return tasksCompletedToday;
    }

    public int getCompletionPercentage() {
        return completionPercentage;
    }

    public int getProductivityScore() {
        return productivityScore;
    }
}
