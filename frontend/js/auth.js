
let selectedRole = "APPLICANT";

document.addEventListener("DOMContentLoaded", () => {
    renderNavbar();

    if (isLoggedIn()) {
        const user = getUser();
        window.location.href = user.role === "ADMIN" ? "admin-dashboard.html" : "index.html";
        return;
    }

    const loginForm = document.getElementById("loginForm");
    if (loginForm) loginForm.addEventListener("submit", handleLogin);

    const registerForm = document.getElementById("registerForm");
    if (registerForm) registerForm.addEventListener("submit", handleRegister);
});

function selectRole(role) {
    selectedRole = role;
    document.getElementById("roleApplicant").classList.toggle("active", role === "APPLICANT");
    document.getElementById("roleAdmin").classList.toggle("active", role === "ADMIN");
    document.getElementById("nameLabel").textContent = role === "ADMIN" ? "Company / your name" : "Full name";
}

async function handleLogin(e) {
    e.preventDefault();
    const btn = document.getElementById("loginBtn");
    const errorBox = document.getElementById("errorBox");
    errorBox.innerHTML = "";
    btn.disabled = true;
    btn.textContent = "Logging in...";

    try {
        const payload = {
            email: document.getElementById("email").value.trim(),
            password: document.getElementById("password").value
        };
        const res = await Api.login(payload);
        saveSession(res);
        window.location.href = res.role === "ADMIN" ? "admin-dashboard.html" : "index.html";
    } catch (err) {
        errorBox.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
        btn.disabled = false;
        btn.textContent = "Log In";
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const btn = document.getElementById("registerBtn");
    const errorBox = document.getElementById("errorBox");
    errorBox.innerHTML = "";
    btn.disabled = true;
    btn.textContent = "Creating account...";

    try {
        const payload = {
            name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            password: document.getElementById("password").value,
            role: selectedRole
        };
        const res = await Api.register(payload);
        saveSession(res);
        window.location.href = res.role === "ADMIN" ? "admin-dashboard.html" : "index.html";
    } catch (err) {
        errorBox.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
        btn.disabled = false;
        btn.textContent = "Create Account";
    }
}
