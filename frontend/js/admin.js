

let myJobs = [];
let currentTab = "jobs";

document.addEventListener("DOMContentLoaded", () => {
    requireRole("ADMIN");
    renderNavbar("admin");
    loadMyJobs();

    document.getElementById("jobForm").addEventListener("submit", handleJobSubmit);
});

function switchTab(tab) {
    currentTab = tab;
    document.getElementById("tabJobs").classList.toggle("active", tab === "jobs");
    document.getElementById("tabApplicants").classList.toggle("active", tab === "applicants");
    document.getElementById("jobsPanel").style.display = tab === "jobs" ? "block" : "none";
    document.getElementById("applicantsPanel").style.display = tab === "applicants" ? "block" : "none";

    if (tab === "applicants") renderApplicantsPanel();
}

async function loadMyJobs() {
    const panel = document.getElementById("jobsPanel");
    try {
        const result = await Api.getMyJobs();
        myJobs = result.content || [];
        renderStats();
        renderJobsTable();
    } catch (err) {
        panel.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
}

function renderStats() {
    const open = myJobs.filter(j => j.status === "OPEN").length;
    const closed = myJobs.filter(j => j.status === "CLOSED").length;
    document.getElementById("statCards").innerHTML = `
        <div class="stat-card"><div class="num">${myJobs.length}</div><div class="label">Total Jobs Posted</div></div>
        <div class="stat-card"><div class="num">${open}</div><div class="label">Open Positions</div></div>
        <div class="stat-card"><div class="num">${closed}</div><div class="label">Closed Positions</div></div>
    `;
}

function renderJobsTable() {
    const panel = document.getElementById("jobsPanel");

    if (myJobs.length === 0) {
        panel.innerHTML = `
            <div class="empty-state">
                <div class="icon">🗂️</div>
                <h3>No jobs posted yet</h3>
                <p>Click "Post a Job" above to create your first listing.</p>
            </div>`;
        return;
    }

    panel.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Title</th>
                    <th>Location</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Posted</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${myJobs.map(j => `
                    <tr>
                        <td>${j.title}</td>
                        <td>${j.location}</td>
                        <td>${jobTypeLabel(j.jobType)}</td>
                        <td><span class="status-badge status-${j.status}">${j.status}</span></td>
                        <td>${timeAgo(j.postedDate)}</td>
                        <td>
                            <div class="actions">
                                <button class="btn btn-ghost btn-sm" onclick="editJob(${j.id})">Edit</button>
                                ${j.status === "OPEN" ? `<button class="btn btn-ghost btn-sm" onclick="closeJob(${j.id})">Close</button>` : ""}
                                <button class="btn btn-danger btn-sm" onclick="deleteJob(${j.id})">Delete</button>
                            </div>
                        </td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;
}

async function renderApplicantsPanel() {
    const panel = document.getElementById("applicantsPanel");
    panel.innerHTML = `<p class="spinner-text">Loading applicants...</p>`;

    if (myJobs.length === 0) {
        panel.innerHTML = `<div class="empty-state"><p>Post a job first to start receiving applicants.</p></div>`;
        return;
    }

    try {
        const allApplicants = [];
        for (const job of myJobs) {
            const apps = await Api.applicationsForJob(job.id);
            allApplicants.push(...apps);
        }

        if (allApplicants.length === 0) {
            panel.innerHTML = `
                <div class="empty-state">
                    <div class="icon">🧑‍💼</div>
                    <h3>No applicants yet</h3>
                    <p>Applicants will show up here once they apply to your jobs.</p>
                </div>`;
            return;
        }

        window.currentApplicants = allApplicants;

        panel.innerHTML = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Applicant</th>
                        <th>Email</th>
                        <th>Job</th>
                        <th>Applied</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${allApplicants.map(a => `
                        <tr>
                            <td>${a.fullName || a.applicantName}</td>
                            <td>${a.email || a.applicantEmail}</td>
                            <td>${a.jobTitle}</td>
                            <td>${new Date(a.appliedDate).toLocaleDateString()}</td>
                            <td><span class="status-badge status-${a.status}">${a.status}</span></td>
                            <td>
                                <div class="actions">
                                    <button class="btn btn-ghost btn-sm" onclick="viewApplicantDetails(${a.id})">View</button>
                                    <select onchange="updateApplicantStatus(${a.id}, this.value)" class="btn-sm" style="border:1px solid var(--border); border-radius:6px; padding:5px;">
                                        <option value="">Change status...</option>
                                        <option value="SHORTLISTED">Shortlist</option>
                                        <option value="SELECTED">Select</option>
                                        <option value="REJECTED">Reject</option>
                                    </select>
                                </div>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>

            <!-- Applicant Details Modal -->
            <div id="applicantModal" style="display:none; position:fixed; inset:0; background:rgba(18,31,58,0.55); z-index:100; align-items:flex-start; justify-content:center; padding:32px 20px; overflow-y:auto;">
                <div class="card-box" style="max-width:640px; width:100%;" id="applicantModalBody"></div>
            </div>
        `;
    } catch (err) {
        panel.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
}

function viewApplicantDetails(applicationId) {
    const a = (window.currentApplicants || []).find(x => x.id === applicationId);
    if (!a) return;

    const row = (label, value) => value ? `<dt>${label}</dt><dd>${value}</dd>` : "";
    const resumeLink = a.resumeUrl
        ? `<a href="http://localhost:8080${a.resumeUrl}" target="_blank" class="btn btn-primary btn-sm">Download Resume</a>`
        : `<span style="color:var(--slate-light);">No resume attached</span>`;

    document.getElementById("applicantModalBody").innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <h2>${a.fullName || a.applicantName}</h2>
            <span class="status-badge status-${a.status}">${a.status}</span>
        </div>
        <p class="sub" style="color:var(--slate); margin-bottom:16px;">Applied for <strong>${a.jobTitle}</strong> on ${new Date(a.appliedDate).toLocaleDateString()}</p>
        <div style="margin-bottom:16px;">${resumeLink}</div>

        <dl style="display:grid; grid-template-columns:1fr 1fr; gap:2px 20px;">
            ${row("Email", a.email || a.applicantEmail)}
            ${row("Phone", a.phone)}
            ${row("Date of Birth", a.dob)}
            ${row("Gender", a.gender)}
            ${row("College / University", a.collegeName)}
            ${row("Degree", a.degree)}
            ${row("Department", a.department)}
            ${row("Current Year", a.currentYear)}
            ${row("Passed-Out Year", a.passedOutYear)}
            ${row("CGPA / Percentage", a.cgpa)}
            ${row("Preferred Location", a.preferredLocation)}
            ${row("Preference", a.jobPreference === "INTERNSHIP" ? "Internship" : a.jobPreference === "FULL_TIME" ? "Full-Time" : a.jobPreference)}
            ${row("Availability Date", a.availabilityDate)}
            ${row("Expected Salary/Stipend", a.expectedSalary)}
            ${a.githubProfile ? `<dt>GitHub</dt><dd><a href="${a.githubProfile}" target="_blank">${a.githubProfile}</a></dd>` : ""}
            ${a.linkedinProfile ? `<dt>LinkedIn</dt><dd><a href="${a.linkedinProfile}" target="_blank">${a.linkedinProfile}</a></dd>` : ""}
        </dl>

        ${a.technicalSkills ? `<div style="margin-top:16px;"><strong>Technical Skills</strong><p style="color:var(--slate); font-size:0.9rem;">${a.technicalSkills}</p></div>` : ""}
        ${a.programmingLanguages ? `<div><strong>Programming Languages</strong><p style="color:var(--slate); font-size:0.9rem;">${a.programmingLanguages}</p></div>` : ""}
        ${a.internshipExperience ? `<div><strong>Internship Experience</strong><p style="color:var(--slate); font-size:0.9rem;">${a.internshipExperience}</p></div>` : ""}
        ${a.projectDetails ? `<div><strong>Project Details</strong><p style="color:var(--slate); font-size:0.9rem;">${a.projectDetails}</p></div>` : ""}
        ${a.coverLetter ? `<div><strong>Why interested in this role</strong><p style="color:var(--slate); font-size:0.9rem;">${a.coverLetter}</p></div>` : ""}

        <button class="btn btn-ghost" style="margin-top:16px;" onclick="document.getElementById('applicantModal').style.display='none'">Close</button>
    `;
    document.getElementById("applicantModal").style.display = "flex";
}

async function updateApplicantStatus(applicationId, status) {
    if (!status) return;
    try {
        await Api.updateApplicationStatus(applicationId, status);
        renderApplicantsPanel();
    } catch (err) {
        alert(err.message);
    }
}

// ---------- Modal: create / edit job ----------
function openJobModal() {
    document.getElementById("modalTitle").textContent = "Post a New Job";
    document.getElementById("jobForm").reset();
    document.getElementById("jobId").value = "";
    document.getElementById("jobFormError").innerHTML = "";
    document.getElementById("jobModal").style.display = "flex";
}

function closeJobModal() {
    document.getElementById("jobModal").style.display = "none";
}

function editJob(id) {
    const job = myJobs.find(j => j.id === id);
    if (!job) return;

    document.getElementById("modalTitle").textContent = "Edit Job";
    document.getElementById("jobId").value = job.id;
    document.getElementById("title").value = job.title;
    document.getElementById("location").value = job.location;
    document.getElementById("jobType").value = job.jobType;
    document.getElementById("category").value = job.category || "";
    document.getElementById("experienceRequired").value = job.experienceRequired || "";
    document.getElementById("salaryMin").value = job.salaryMin || "";
    document.getElementById("salaryMax").value = job.salaryMax || "";
    document.getElementById("vacancies").value = job.vacancies || 1;
    document.getElementById("applicationDeadline").value = job.applicationDeadline || "";
    document.getElementById("skillsRequired").value = job.skillsRequired || "";
    document.getElementById("description").value = job.description;
    document.getElementById("requirements").value = job.requirements || "";
    document.getElementById("responsibilities").value = job.responsibilities || "";
    document.getElementById("jobFormError").innerHTML = "";
    document.getElementById("jobModal").style.display = "flex";
}

async function handleJobSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById("saveJobBtn");
    const errorBox = document.getElementById("jobFormError");
    btn.disabled = true;
    btn.textContent = "Saving...";

    const payload = {
        title: document.getElementById("title").value.trim(),
        location: document.getElementById("location").value.trim(),
        jobType: document.getElementById("jobType").value,
        category: document.getElementById("category").value.trim(),
        experienceRequired: document.getElementById("experienceRequired").value.trim(),
        salaryMin: document.getElementById("salaryMin").value || null,
        salaryMax: document.getElementById("salaryMax").value || null,
        vacancies: parseInt(document.getElementById("vacancies").value) || 1,
        applicationDeadline: document.getElementById("applicationDeadline").value || null,
        skillsRequired: document.getElementById("skillsRequired").value.trim(),
        description: document.getElementById("description").value.trim(),
        requirements: document.getElementById("requirements").value.trim(),
        responsibilities: document.getElementById("responsibilities").value.trim()
    };

    const jobId = document.getElementById("jobId").value;

    try {
        if (jobId) {
            await Api.updateJob(jobId, payload);
        } else {
            await Api.createJob(payload);
        }
        closeJobModal();
        await loadMyJobs();
    } catch (err) {
        errorBox.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    } finally {
        btn.disabled = false;
        btn.textContent = "Save Job";
    }
}

async function closeJob(id) {
    if (!confirm("Stop accepting applications for this job?")) return;
    try {
        await Api.closeJob(id);
        loadMyJobs();
    } catch (err) {
        alert(err.message);
    }
}

async function deleteJob(id) {
    if (!confirm("Delete this job posting? This cannot be undone.")) return;
    try {
        await Api.deleteJob(id);
        loadMyJobs();
    } catch (err) {
        alert(err.message);
    }
}
