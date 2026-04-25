// assets/js/login.js

const API_URL = "https://new-repo-bz7b.onrender.com/api/users";

const loginForm = document.getElementById("login-form");
const passwordToggles = document.querySelectorAll("[data-toggle-password]");

// ===============================
// SHOW / HIDE PASSWORD
// ===============================
passwordToggles.forEach(button => {
    button.addEventListener("click", () => {
        const inputId = button.dataset.togglePassword;
        const input = document.getElementById(inputId);

        if (input.type === "password") {
            input.type = "text";
            button.textContent = "Hide";
        } else {
            input.type = "password";
            button.textContent = "Show";
        }
    });
});

// ===============================
// LOGIN FORM SUBMIT
// ===============================
loginForm.addEventListener("submit", async(e) => {
    e.preventDefault();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value.trim();
    const rememberMe = loginForm.rememberMe.checked;

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Login failed.");
            return;
        }

        // Save User
        if (rememberMe) {
            localStorage.setItem("skybookUser", JSON.stringify(data.user));
        } else {
            sessionStorage.setItem("skybookUser", JSON.stringify(data.user));
        }

        alert("Login Successful!");

        // Redirect Based On Role
        if (data.user.role === "admin") {
            window.location.href = "admin.html";
        } else {
            window.location.href = "index.html";
        }

    } catch (error) {
        console.error(error);
        alert("Server connection failed.");
    }
});

// ===============================
// FORGOT PASSWORD
// ===============================
document.getElementById("forgot-password-link")
    .addEventListener("click", () => {
        alert("Please contact Elite Airways support.");
    });