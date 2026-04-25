// assets/js/register.js

const API_URL = "https://new-repo-bz7b.onrender.com/api/users";

const registerForm = document.getElementById("register-form");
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
// REGISTER FORM SUBMIT
// ===============================
registerForm.addEventListener("submit", async(e) => {
    e.preventDefault();

    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value.trim();
    const confirmPassword = document.getElementById("register-confirm-password").value.trim();
    const phone = document.getElementById("register-phone").value.trim();

    // Validate Password Match
    if (password !== confirmPassword) {
        alert("Passwords do not match.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                password,
                phone
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Registration failed.");
            return;
        }

        alert("Registration Successful!");
        window.location.href = "login.html";

    } catch (error) {
        console.error(error);
        alert("Server connection failed.");
    }
});