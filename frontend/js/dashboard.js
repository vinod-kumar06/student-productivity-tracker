const API_BASE_URL = "http://localhost:8080";
const user = JSON.parse(localStorage.getItem("studentUser"));

let tasks = [];
let currentFilter = "ALL";
let editingTaskId = null;
let timerSeconds = 25 * 60;
let timerMode = "focus";
let timerInterval = null;

if (!user || !user.userId) {
    window.location.href = "login.html";
}

const userNameEl = document.getElementById("userName");
const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const formTitle = document.getElementById("formTitle");
const submitTaskBtn = document.getElementById("submitTaskBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const timerDisplay = document.getElementById("timerDisplay");

userNameEl.textContent = `Welcome, ${user.name}`;

function authHeaders() {
    return {
        "Content-Type": "application/json",
        "X-User-Id": user.userId
    };
}

async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            ...authHeaders(),
            ...(options.headers || {})
        }
    });

    const hasBody = response.headers.get("content-type")?.includes("application/json");
    const result = hasBody ? await response.json() : null;

    if (!response.ok) {
        throw new Error(result?.message || Object.values(result || {})[0] || "Request failed");
    }

    return result;
}

function showToast(message) {
    alert(message);
}

async function loadTasks() {
    try {
        tasks = await apiRequest("/tasks");
        renderTasks();
        await loadAnalytics();
    } catch (error) {
        showToast(error.message);
    }
}

async function loadAnalytics() {
    const analytics = await apiRequest("/analytics");
    document.getElementById("totalTasks").textContent = analytics.totalTasks;
    document.getElementById("completedTasks").textContent = analytics.completedTasks;
    document.getElementById("pendingTasks").textContent = analytics.pendingTasks;
    document.getElementById("completionPercentage").textContent = `${analytics.completionPercentage}%`;
    document.getElementById("tasksToday").textContent = analytics.tasksCompletedToday;
    document.getElementById("productivityScore").textContent = `${analytics.productivityScore}/100`;
    drawBarChart(analytics);
}

function drawBarChart(analytics) {
    const bars = [
        { label: "Completed", value: analytics.completedTasks, max: Math.max(analytics.totalTasks, 1) },
        { label: "Pending", value: analytics.pendingTasks, max: Math.max(analytics.totalTasks, 1) },
        { label: "Today", value: analytics.tasksCompletedToday, max: Math.max(analytics.totalTasks, 1) },
        { label: "Score", value: analytics.productivityScore, max: 100 }
    ];

    document.getElementById("analyticsBars").innerHTML = bars.map((bar) => {
        const width = Math.min(100, Math.round((bar.value / bar.max) * 100));
        return `
            <div class="bar-row">
                <span>${bar.label}</span>
                <div class="bar-track"><div class="bar-fill" style="width: ${width}%"></div></div>
                <strong>${bar.value}</strong>
            </div>
        `;
    }).join("");
}

function renderTasks() {
    const filteredTasks = tasks.filter((task) => {
        if (currentFilter === "COMPLETED") return task.status === "COMPLETED";
        if (currentFilter === "PENDING") return task.status === "PENDING";
        return true;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `<div class="empty-state">No tasks found for this view.</div>`;
        return;
    }

    taskList.innerHTML = filteredTasks.map((task) => `
        <article class="task-item ${task.status === "COMPLETED" ? "completed" : ""}">
            <div>
                <h3>${escapeHtml(task.title)}</h3>
                <p>${escapeHtml(task.description || "No description added.")}</p>
                <div class="task-meta">
                    <span class="pill ${task.priority.toLowerCase()}">${task.priority}</span>
                    <span class="pill">${task.status === "COMPLETED" ? "Completed" : "Pending"}</span>
                    <span class="pill">${task.deadline || "No deadline"}</span>
                </div>
            </div>
            <div class="task-actions">
                <button class="icon-button" onclick="toggleTask(${task.id})">
                    ${task.status === "COMPLETED" ? "Pending" : "Done"}
                </button>
                <button class="icon-button" onclick="startEdit(${task.id})">Edit</button>
                <button class="icon-button delete" onclick="deleteTask(${task.id})">Delete</button>
            </div>
        </article>
    `).join("");
}

function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = value;
    return div.innerHTML;
}

taskForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(taskForm);
    const payload = {
        title: formData.get("title"),
        description: formData.get("description"),
        deadline: formData.get("deadline") || null,
        priority: formData.get("priority"),
        status: formData.get("status")
    };

    try {
        if (editingTaskId) {
            await apiRequest(`/tasks/${editingTaskId}`, {
                method: "PUT",
                body: JSON.stringify(payload)
            });
            showToast("Task updated successfully");
        } else {
            await apiRequest("/tasks", {
                method: "POST",
                body: JSON.stringify(payload)
            });
            showToast("Task added successfully");
        }

        resetTaskForm();
        await loadTasks();
    } catch (error) {
        showToast(error.message);
    }
});

function startEdit(taskId) {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;

    editingTaskId = taskId;
    taskForm.title.value = task.title;
    taskForm.description.value = task.description || "";
    taskForm.deadline.value = task.deadline || "";
    taskForm.priority.value = task.priority;
    taskForm.status.value = task.status;
    formTitle.textContent = "Edit Task";
    submitTaskBtn.textContent = "Update Task";
    cancelEditBtn.hidden = false;
}

async function toggleTask(taskId) {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;

    try {
        await apiRequest(`/tasks/${taskId}`, {
            method: "PUT",
            body: JSON.stringify({
                title: task.title,
                description: task.description,
                deadline: task.deadline,
                priority: task.priority,
                status: task.status === "COMPLETED" ? "PENDING" : "COMPLETED"
            })
        });
        await loadTasks();
    } catch (error) {
        showToast(error.message);
    }
}

async function deleteTask(taskId) {
    if (!confirm("Delete this task?")) return;

    try {
        await apiRequest(`/tasks/${taskId}`, { method: "DELETE" });
        showToast("Task deleted successfully");
        await loadTasks();
    } catch (error) {
        showToast(error.message);
    }
}

function resetTaskForm() {
    editingTaskId = null;
    taskForm.reset();
    taskForm.status.value = "PENDING";
    formTitle.textContent = "Add Task";
    submitTaskBtn.textContent = "Add Task";
    cancelEditBtn.hidden = true;
}

cancelEditBtn.addEventListener("click", resetTaskForm);

document.querySelectorAll(".filter-btn").forEach((button) => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach((item) => item.classList.remove("active"));
        button.classList.add("active");
        currentFilter = button.dataset.filter;
        renderTasks();
    });
});

function setTimerMode(mode) {
    timerMode = mode;
    timerSeconds = mode === "focus" ? 25 * 60 : 5 * 60;
    pauseTimer();
    updateTimerDisplay();
    document.querySelectorAll(".mode-btn").forEach((button) => {
        button.classList.toggle("active", button.dataset.mode === mode);
    });
}

function updateTimerDisplay() {
    const minutes = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
    const seconds = String(timerSeconds % 60).padStart(2, "0");
    timerDisplay.textContent = `${minutes}:${seconds}`;
}

function startTimer() {
    if (timerInterval) return;

    timerInterval = setInterval(() => {
        timerSeconds -= 1;
        updateTimerDisplay();

        if (timerSeconds <= 0) {
            pauseTimer();
            showToast(timerMode === "focus" ? "Focus session complete. Time for a break." : "Break finished. Ready to focus?");
            setTimerMode(timerMode === "focus" ? "break" : "focus");
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function resetTimer() {
    setTimerMode(timerMode);
}

document.getElementById("startTimer").addEventListener("click", startTimer);
document.getElementById("pauseTimer").addEventListener("click", pauseTimer);
document.getElementById("resetTimer").addEventListener("click", resetTimer);
document.querySelectorAll(".mode-btn").forEach((button) => {
    button.addEventListener("click", () => setTimerMode(button.dataset.mode));
});

document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("studentUser");
    window.location.href = "login.html";
});

updateTimerDisplay();
loadTasks();
