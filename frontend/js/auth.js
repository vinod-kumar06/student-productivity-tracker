const API_BASE_URL = "http://localhost:8080";

function showMessage(message, type = "") {
    const messageEl = document.getElementById("message");
    messageEl.textContent = message;
    messageEl.className = `message ${type}`;
}

async function postJson(path, data) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });

    const result = await response.json();
    if (!response.ok) {
        throw new Error(result.message || Object.values(result)[0] || "Request failed");
    }
    return result;
}

function saveUser(user) {
    localStorage.setItem("studentUser", JSON.stringify(user));
}

const registerForm = document.getElementById("registerForm");
if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const formData = new FormData(registerForm);
        const payload = {
            name: formData.get("name"),
            email: formData.get("email"),
            password: formData.get("password")
        };

        try {
            const user = await postJson("/register", payload);
            saveUser(user);
            showMessage("Registration successful. Opening your dashboard...", "success");
            setTimeout(() => window.location.href = "dashboard.html", 700);
        } catch (error) {
            showMessage(error.message, "error");
        }
    });
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const formData = new FormData(loginForm);
        const payload = {
            email: formData.get("email"),
            password: formData.get("password")
        };

        try {
            const user = await postJson("/login", payload);
            saveUser(user);
            showMessage("Login successful. Opening your dashboard...", "success");
            setTimeout(() => window.location.href = "dashboard.html", 700);
        } catch (error) {
            showMessage(error.message, "error");
        }
    });
}
