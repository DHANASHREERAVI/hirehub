

const API_BASE = "http://localhost:8087/api";

function getToken() {
    return localStorage.getItem("jp_token");
}

function getUser() {
    const raw = localStorage.getItem("jp_user");
    return raw ? JSON.parse(raw) : null;
}

function saveSession(authResponse) {
    localStorage.setItem("jp_token", authResponse.token);
    localStorage.setItem("jp_user", JSON.stringify({
        id: authResponse.userId,
        name: authResponse.name,
        email: authResponse.email,
        role: authResponse.role
    }));
}

function clearSession() {
    localStorage.removeItem("jp_token");
    localStorage.removeItem("jp_user");
}

function isLoggedIn() {
    return !!getToken();
}

function requireRole(role) {
    const user = getUser();
    if (!user || user.role !== role) {
        window.location.href = "login.html";
    }
    return user;
}

/**
 * Core request helper.
 * @param {string} path - e.g. "/jobs" or "/auth/login"
 * @param {object} options - { method, body, auth }
 */
async function apiRequest(path, options = {}) {
    const { method = "GET", body, auth = false } = options;

    const headers = { "Content-Type": "application/json" };
    if (auth) {
        const token = getToken();
        if (token) headers["Authorization"] = "Bearer " + token;
    }

    let response;
    try {
        response = await fetch(API_BASE + path, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined
        });
    } catch (err) {
        throw new Error("Could not reach the server. Is the backend running on port 8080?");
    }

    let data = null;
    const text = await response.text();
    if (text) {
        try { data = JSON.parse(text); } catch (e) { data = null; }
    }

    if (!response.ok) {
        const message = (data && (data.error || Object.values(data)[0])) || "Something went wrong";
        throw new Error(message);
    }

    return data;
}

const Api = {
    // ---- Auth ----
    register: (payload) => apiRequest("/auth/register", { method: "POST", body: payload }),
    login: (payload) => apiRequest("/auth/login", { method: "POST", body: payload }),

    
    searchJobs: (params = {}) => {
        const query = new URLSearchParams(
            Object.entries(params).filter(([, v]) => v !== "" && v !== null && v !== undefined)
        ).toString();
        return apiRequest("/jobs" + (query ? "?" + query : ""));
    },
    getJob: (id) => apiRequest(`/jobs/${id}`),
    getMyJobs: (page = 0) => apiRequest(`/jobs/my-jobs?page=${page}&size=50`, { auth: true }),
    createJob: (payload) => apiRequest("/jobs", { method: "POST", body: payload, auth: true }),
    updateJob: (id, payload) => apiRequest(`/jobs/${id}`, { method: "PUT", body: payload, auth: true }),
    closeJob: (id) => apiRequest(`/jobs/${id}/close`, { method: "PUT", auth: true }),
    deleteJob: (id) => apiRequest(`/jobs/${id}`, { method: "DELETE", auth: true }),

    
    apply: (payload) => apiRequest("/applications", { method: "POST", body: payload, auth: true }),
    myApplications: () => apiRequest("/applications/my-applications", { auth: true }),
    applicationsForJob: (jobId) => apiRequest(`/applications/job/${jobId}`, { auth: true }),
    updateApplicationStatus: (id, status) =>
        apiRequest(`/applications/${id}/status`, { method: "PUT", body: { status }, auth: true }),

    
    uploadResume: async (file) => {
        const formData = new FormData();
        formData.append("file", file);

        const headers = {};
        const token = getToken();
        if (token) headers["Authorization"] = "Bearer " + token;

        let response;
        try {
            response = await fetch(API_BASE + "/files/resumes/upload", {
                method: "POST",
                headers,
                body: formData
            });
        } catch (err) {
            throw new Error("Could not reach the server to upload your resume.");
        }

        const text = await response.text();
        let data = null;
        if (text) { try { data = JSON.parse(text); } catch (e) { data = null; } }

        if (!response.ok) {
            throw new Error((data && (data.error || Object.values(data)[0])) || "Resume upload failed");
        }
        return data.resumeUrl;
    }
};


function timeAgo(dateStr) {
    if (!dateStr) return "";
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diffMs / 86400000);
    if (days <= 0) return "Posted today";
    if (days === 1) return "Posted 1 day ago";
    if (days < 30) return `Posted ${days} days ago`;
    const months = Math.floor(days / 30);
    return `Posted ${months} month${months > 1 ? "s" : ""} ago`;
}

function formatSalary(min, max) {
    if (!min && !max) return null;
    const fmt = (n) => `₹${(n / 100000).toFixed(1)}L`;
    if (min && max) return `${fmt(min)} - ${fmt(max)}`;
    return fmt(min || max);
}

function jobTypeLabel(type) {
    const map = {
        FULL_TIME: "Full-time",
        PART_TIME: "Part-time",
        INTERNSHIP: "Internship",
        CONTRACT: "Contract",
        REMOTE: "Remote"
    };
    return map[type] || type;
}

function renderNavbar(activePage = "") {
    const user = getUser();
    const el = document.getElementById("navbar");
    if (!el) return;

    let links = "";
    if (user && user.role === "ADMIN") {
        links = `
            <a href="admin-dashboard.html" class="${activePage === 'admin' ? 'active' : ''}">Dashboard</a>
            <span style="color:#8992A6;">Hi, ${user.name.split(" ")[0]}</span>
            <button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>
        `;
    } else if (user && user.role === "APPLICANT") {
        links = `
            <a href="index.html" class="${activePage === 'jobs' ? 'active' : ''}">Find Jobs</a>
            <a href="my-applications.html" class="${activePage === 'applications' ? 'active' : ''}">My Applications</a>
            <span style="color:#8992A6;">Hi, ${user.name.split(" ")[0]}</span>
            <button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>
        `;
    } else {
        links = `
            <a href="index.html" class="${activePage === 'jobs' ? 'active' : ''}">Find Jobs</a>
            <a href="login.html" class="btn btn-outline btn-sm">Login</a>
            <a href="register.html" class="btn btn-primary btn-sm">Sign Up</a>
        `;
    }

    el.innerHTML = `
        <div class="container">
            <a href="index.html" class="brand">Hire<span class="dot">Hub</span></a>
            <nav class="nav-links">${links}</nav>
        </div>
    `;
}

function logout() {
    clearSession();
    window.location.href = "index.html";
}
