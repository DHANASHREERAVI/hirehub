

document.addEventListener("DOMContentLoaded", () => {
    requireRole("APPLICANT");
    renderNavbar("applications");
    loadApplications();
});

async function loadApplications() {
    const content = document.getElementById("content");
    try {
        const apps = await Api.myApplications();

        if (apps.length === 0) {
            content.innerHTML = `
                <div class="empty-state">
                    <div class="icon">📄</div>
                    <h3>No applications yet</h3>
                    <p>Browse open roles and apply to get started.</p>
                    <br>
                    <a href="index.html" class="btn btn-primary">Find Jobs</a>
                </div>`;
            return;
        }

        content.innerHTML = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Job Title</th>
                        <th>Applied On</th>
                        <th>Status</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    ${apps.map(a => `
                        <tr>
                            <td>${a.jobTitle}</td>
                            <td>${new Date(a.appliedDate).toLocaleDateString()}</td>
                            <td><span class="status-badge status-${a.status}">${a.status}</span></td>
                            <td><a href="job-details.html?id=${a.jobId}" class="btn btn-ghost btn-sm">View Job</a></td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        `;
    } catch (err) {
        content.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
}
