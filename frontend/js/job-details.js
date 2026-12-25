

let currentJob = null;

document.addEventListener("DOMContentLoaded", () => {
    renderNavbar("jobs");
    loadJob();
});

function getJobIdFromUrl() {
    return new URLSearchParams(window.location.search).get("id");
}

async function loadJob() {
    const id = getJobIdFromUrl();
    const content = document.getElementById("content");

    if (!id) {
        content.innerHTML = `<div class="alert alert-error">No job specified.</div>`;
        return;
    }

    try {
        currentJob = await Api.getJob(id);
        renderJob(currentJob);
    } catch (err) {
        content.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
}

function renderJob(job) {
    const salary = formatSalary(job.salaryMin, job.salaryMax);
    const user = getUser();
    const isApplicant = user && user.role === "APPLICANT";
    const isClosed = job.status === "CLOSED";

    document.getElementById("content").innerHTML = `
        <div class="jd-header">
            <div class="row-top">
                <div>
                    <h1>${job.title}</h1>
                    <div class="company">${job.companyName} · ${job.location}</div>
                    <div class="meta" style="margin-top:12px;">
                        <span class="pill type">${jobTypeLabel(job.jobType)}</span>
                        ${job.category ? `<span class="pill">${job.category}</span>` : ""}
                        <span class="status-badge status-${job.status}">${job.status}</span>
                    </div>
                </div>
                <div style="text-align:right;">
                    ${salary ? `<div style="font-weight:700; font-size:1.1rem; margin-bottom:8px;">${salary}</div>` : ""}
                    ${renderApplyButton(user, isApplicant, isClosed)}
                </div>
            </div>
        </div>

        <div id="applyMsg"></div>

        <div class="jd-grid">
            <div>
                <div class="jd-section">
                    <h3>Job Description</h3>
                    <p>${nl2br(job.description)}</p>
                </div>
                ${job.requirements ? `
                <div class="jd-section">
                    <h3>Requirements</h3>
                    <p>${nl2br(job.requirements)}</p>
                </div>` : ""}
                ${job.responsibilities ? `
                <div class="jd-section">
                    <h3>Responsibilities</h3>
                    <p>${nl2br(job.responsibilities)}</p>
                </div>` : ""}
            </div>
            <div class="jd-sidebar">
                <div class="card-box">
                    <dl>
                        <dt>Experience</dt>
                        <dd>${job.experienceRequired || "Not specified"}</dd>
                        <dt>Vacancies</dt>
                        <dd>${job.vacancies || 1}</dd>
                        <dt>Skills</dt>
                        <dd>${job.skillsRequired || "Not specified"}</dd>
                        <dt>Application Deadline</dt>
                        <dd>${job.applicationDeadline || "Open until filled"}</dd>
                        <dt>Posted</dt>
                        <dd>${timeAgo(job.postedDate)}</dd>
                    </dl>
                </div>
            </div>
        </div>
    `;
}

function renderApplyButton(user, isApplicant, isClosed) {
    if (isClosed) {
        return `<button class="btn btn-ghost" disabled>Applications Closed</button>`;
    }
    if (!user) {
        return `<a href="login.html" class="btn btn-primary">Log in to Apply</a>`;
    }
    if (!isApplicant) {
        return "";
    }
    return `<button type="button" class="btn btn-primary" id="applyBtn" onclick="openApplyModal()">Apply Now</button>`;
}

function openApplyModal() {
    document.getElementById("applyModalTitle").textContent = `Apply for ${currentJob.title}`;
    document.getElementById("applyFormError").innerHTML = "";
    document.getElementById("fullApplyForm").reset();
    document.getElementById("applyModal").style.display = "flex";
}

function closeApplyModal() {
    document.getElementById("applyModal").style.display = "none";
}

document.addEventListener("submit", (e) => {
    if (e.target && e.target.id === "fullApplyForm") {
        handleFullApply(e);
    }
});

async function handleFullApply(e) {
    e.preventDefault();
    const btn = document.getElementById("submitApplyBtn");
    const errorBox = document.getElementById("applyFormError");
    errorBox.innerHTML = "";
    btn.disabled = true;
    btn.textContent = "Uploading resume...";

    try {
        // Step 1: upload the resume file
        const fileInput = document.getElementById("resumeFile");
        const file = fileInput.files[0];
        if (!file) throw new Error("Please attach your resume.");

        const resumeUrl = await Api.uploadResume(file);

        // Step 2: submit the full application
        btn.textContent = "Submitting application...";
        const payload = {
            jobId: currentJob.id,
            resumeUrl: resumeUrl,
            coverLetter: document.getElementById("whyInterested").value.trim(),
            fullName: document.getElementById("fullName").value.trim(),
            dob: document.getElementById("dob").value,
            gender: document.getElementById("gender").value,
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            collegeName: document.getElementById("collegeName").value.trim(),
            degree: document.getElementById("degree").value.trim(),
            department: document.getElementById("department").value.trim(),
            currentYear: document.getElementById("currentYear").value,
            passedOutYear: parseInt(document.getElementById("passedOutYear").value) || null,
            cgpa: document.getElementById("cgpa").value.trim(),
            technicalSkills: document.getElementById("technicalSkills").value.trim(),
            programmingLanguages: document.getElementById("programmingLanguages").value.trim(),
            internshipExperience: document.getElementById("internshipExperience").value.trim(),
            projectDetails: document.getElementById("projectDetails").value.trim(),
            githubProfile: document.getElementById("githubProfile").value.trim(),
            linkedinProfile: document.getElementById("linkedinProfile").value.trim(),
            preferredLocation: document.getElementById("preferredLocation").value.trim(),
            jobPreference: document.getElementById("jobPreference").value,
            availabilityDate: document.getElementById("availabilityDate").value,
            expectedSalary: document.getElementById("expectedSalary").value.trim()
        };

        await Api.apply(payload);

        closeApplyModal();
        document.getElementById("applyMsg").innerHTML =
            `<div class="alert alert-success">Application submitted! Track it under "My Applications".</div>`;
        document.getElementById("applyBtn").textContent = "Applied ✓";
        document.getElementById("applyBtn").disabled = true;
    } catch (err) {
        errorBox.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    } finally {
        btn.disabled = false;
        btn.textContent = "Submit Application";
    }
}

function nl2br(str) {
    if (!str) return "";
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML.replace(/\n/g, "<br>");
}
