# HireHub — Job Portal (Full Stack)

A Naukri/Indeed-style job portal: Admins post job openings, applicants browse/search listings and apply.

- **Frontend:** HTML, CSS, vanilla JavaScript (`/frontend`)
- **Backend:** Spring Boot REST API with JWT auth (`/backend`)
- **Database:** MySQL (`/database/job_portal_schema.sql`)

## 1. Database Setup

1. Make sure MySQL is running locally.
2. Run the schema script:
   ```
   mysql -u root -p < database/job_portal_schema.sql
   ```
   This creates the `job_portal` database and all tables. (Spring Boot's
   `ddl-auto=update` will also auto-create/sync tables on startup, so this
   step is optional but recommended for the sample seed data.)

## 2. Backend Setup (Spring Boot)

1. Open `backend/` in your IDE (IntelliJ / Eclipse / VS Code) as a Maven project.
2. Edit `backend/src/main/resources/application.properties`:
   - Set `spring.datasource.username` and `spring.datasource.password` to your MySQL credentials.
   - Optionally change `jwt.secret` to your own random string.
3. Run the app:
   ```
   cd backend
   mvn spring-boot:run
   ```
   The API starts on **http://localhost:8080**.

### Key API Endpoints

| Method | Endpoint                              | Access     | Description                       |
|--------|----------------------------------------|------------|------------------------------------|
| POST   | `/api/auth/register`                  | Public     | Register as ADMIN or APPLICANT     |
| POST   | `/api/auth/login`                     | Public     | Log in, returns JWT                |
| GET    | `/api/jobs`                           | Public     | Search/browse jobs (filters + paging) |
| GET    | `/api/jobs/{id}`                      | Public     | Job details                        |
| POST   | `/api/jobs`                           | Admin      | Post a new job                     |
| PUT    | `/api/jobs/{id}`                      | Admin      | Edit a job                         |
| PUT    | `/api/jobs/{id}/close`                | Admin      | Stop accepting applications        |
| DELETE | `/api/jobs/{id}`                      | Admin      | Delete a job                       |
| GET    | `/api/jobs/my-jobs`                   | Admin      | Jobs posted by the logged-in admin |
| POST   | `/api/applications`                   | Applicant  | Apply to a job                     |
| GET    | `/api/applications/my-applications`   | Applicant  | Applicant's own applications       |
| GET    | `/api/applications/job/{jobId}`       | Admin      | View applicants for a job          |
| PUT    | `/api/applications/{id}/status`       | Admin      | Update application status          |

Send the JWT from login/register as `Authorization: Bearer <token>` on protected routes.

## 3. Frontend Setup

The frontend is plain HTML/CSS/JS — no build step needed.

1. Open `frontend/index.html` with a local server (e.g. VS Code's "Live Server" extension,
   or `python3 -m http.server` from inside the `frontend/` folder). Opening the file directly
   via `file://` also works for most browsers, but a local server avoids CORS quirks.
2. The frontend calls the backend at `http://localhost:8080/api` — this is set in
   `frontend/js/api.js` (`API_BASE` constant). Change it if you deploy the backend elsewhere.

### Pages
- `index.html` — public job search/listing (home page)
- `login.html` / `register.html` — auth (role selector: applicant or employer)
- `job-details.html` — job detail + apply button
- `my-applications.html` — applicant's application tracker
- `admin-dashboard.html` — admin: post/edit/close/delete jobs, view & update applicants

## 4. Suggested Next Steps

- Add real resume file upload (currently `resumeUrl` is a plain string field — wire up
  multipart upload with Spring's `MultipartFile` and store files under `uploads/resumes`).
- Add pagination controls on the frontend job list (backend already supports `page`/`size`).
- Add applicant profile pages (skills, education) using the `applicant_profiles` table.
- Add email notifications when application status changes.
- Deploy: backend to Render/Railway, frontend to Netlify/Vercel/GitHub Pages, DB to
  PlanetScale/Railway MySQL.
