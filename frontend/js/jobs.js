

document.addEventListener("DOMContentLoaded", () => {
    renderNavbar("jobs");
    loadJobs();

    document.getElementById("searchForm").addEventListener("submit", (e) => {
        e.preventDefault();
        loadJobs();
    });

    document.getElementById("applyFiltersBtn").addEventListener("click", loadJobs);
});

async function loadJobs() {
    const listEl = document.getElementById("jobList");
    const countEl = document.getElementById("resultCount");
    listEl.innerHTML = `<p class="spinner-text">Loading jobs...</p>`;

    const params = {
        keyword: document.getElementById("keyword")?.value || "",
        location: document.getElementById("location")?.value || "",
        jobType: document.getElementById("jobType")?.value || document.getElementById("filterJobType")?.value || "",
        category: document.getElementById("filterCategory")?.value || "",
        page: 0,
        size: 20
    };

    try {
        const result = await Api.searchJobs(params);
        const jobs = result.content || [];

        countEl.textContent = `${result.totalElements ?? jobs.length} result${(result.totalElements ?? jobs.length) === 1 ? "" : "s"}`;

        if (jobs.length === 0) {
            listEl.innerHTML = `
                <div class="empty-state">
                    <div class="icon">🔍</div>
                    <h3>No jobs match your search</h3>
                    <p>Try clearing filters or searching a different keyword.</p>
                </div>`;
            return;
        }

        listEl.innerHTML = jobs.map(renderJobCard).join("");
    } catch (err) {
        listEl.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
}

function renderJobCard(job) {
    const salary = formatSalary(job.salaryMin, job.salaryMax);
    return `
        <div class="job-card" onclick="window.location.href='job-details.html?id=${job.id}'">
            <div class="row-top">
                <div>
                    <h3>${escapeHtml(job.title)}</h3>
                    <div class="company">${escapeHtml(job.companyName)} · ${escapeHtml(job.location)}</div>
                </div>
                <span class="posted-ago">${timeAgo(job.postedDate)}</span>
            </div>
            <div class="meta">
                <span class="pill type">${jobTypeLabel(job.jobType)}</span>
                ${job.category ? `<span class="pill">${escapeHtml(job.category)}</span>` : ""}
                ${job.experienceRequired ? `<span class="pill">${escapeHtml(job.experienceRequired)}</span>` : ""}
                ${salary ? `<span class="pill salary">${salary}</span>` : ""}
            </div>
        </div>
    `;
}

function escapeHtml(str) {
    if (!str) return "";
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}
