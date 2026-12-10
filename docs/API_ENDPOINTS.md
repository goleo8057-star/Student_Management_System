# SMS API Endpoints

The Node.js API in `server/` implements these routes. `/api/health`, `/api/auth/login`, and `/api/auth/accept-invitation` are public; all other routes require a bearer access token.

Base URL (local): `http://localhost:5000/api`

| Database table | Collection endpoint | Item endpoint | Operations |
|---|---|---|---|
| DEPARTMENT | `/departments` | `/departments/:dept_id` | GET, POST, PUT, DELETE |
| student | `/students` | `/students/:student_id` | GET, POST, PUT, DELETE |
| faculty | `/faculty` | `/faculty/:faculty_id` | GET, POST, PUT, DELETE |
| COURSE | `/courses` | `/courses/:course_id` | GET, POST, PUT, DELETE |
| subjects | `/subjects` | `/subjects/:subject_id` | GET, POST, PUT, DELETE |
| CLASSROOM | `/classrooms` | `/classrooms/:class_id` | GET, POST, PUT, DELETE |
| enrollment | `/enrollments` | `/enrollments/:enrollment_id` | GET, POST, PUT, DELETE |
| fees | `/fees` | `/fees/:fees_id` | GET, POST, PUT, DELETE |
| Examination | `/examinations` | `/examinations/:exam_id` | GET, POST, PUT, DELETE |
| Result | `/results` | `/results/:result_id` | GET, POST, PUT, DELETE |
| Library | `/library` | `/library/:issue_id` | GET, POST, PUT, DELETE |
| Attendance | `/attendance` | `/attendance/:attendance_id` | GET, POST, PUT, DELETE |
| Assignment | `/assignments` | `/assignments/:assignment_id` | GET, POST, PUT, DELETE |
| Hostel | `/hostels` | `/hostels/:hostel_id` | GET, POST, PUT, DELETE |

Authentication and health endpoints:

| Endpoint | Purpose |
|---|---|
| `POST /auth/login` | Sign in with the API administrator email, password, and current six-digit TOTP code; returns `accessToken` |
| `POST /auth/accept-invitation` | Accept a one-time invitation and choose a password (minimum 12 characters) |
| `GET /auth/me` | Return the signed-in account details |
| `GET /health` | Verify that the API can query MySQL |

College and access-management endpoints:

| Endpoint | Purpose |
|---|---|
| `GET /college-profile` | Read the installation's college profile |
| `PUT /college-profile` | Create or update college details (administrator only) |
| `GET /users` | Administrator: list all accounts. Staff: list teachers they invited. |
| `PUT /users/:id/status` | Enable or disable an invited account (administrator only) |
| `GET /invitations` | Administrator: list all pending invitations. Staff: list their own pending invitations. |
| `POST /invitations` | Create a 72-hour, one-time invitation. Administrator: staff or student. Staff: teacher. |
| `DELETE /invitations/:id` | Revoke a pending invitation. Administrators can revoke any; staff can revoke their own. |

## Roles

- **Administrator:** full module access, college profile, and account/invitation management. The administrator invites staff and students. The administrator account is configured in `server/.env` and requires TOTP.
- **Staff:** operational module access and invitation management for teachers they invite. Staff cannot invite other staff or students, view other staff members' invitations, or disable accounts.
- **Teacher:** academic modules and teaching records. Teachers are invited by staff.
- **Teacher:** reads academic modules, may manage attendance, assignments, examinations, and results; student list responses omit contact and demographic details.
- **Staff:** manages student services and operational modules; salary and department-budget fields are omitted.
- **Student:** read-only access to the linked student's own record, subjects, enrollments, fees, examinations, results, library issues, attendance, and hostel record.

Role restrictions are enforced by the API in addition to the frontend navigation. Apply `database/access_schema.sql` after `database/schema.sql` before using profile or invitation features. Set `APP_BASE_URL` in the private server environment to the frontend origin, particularly in production.

These paths are relative to the `/api` base URL. For example, the full local health URL is `http://localhost:5000/api/health`.
Provision the authenticator once with `npm run setup:totp`; the setup command writes the TOTP secret to the private `server/.env`.

## Example request

`POST /api/students`

```json
{
  "student_id": 1004,
  "name": "Sample Student",
  "email": "sample@campus.edu",
  "phone": "9876543213",
  "dob": "2005-03-15",
  "dept_id": 1,
  "age": 21,
  "gender": "Other"
}
```

## Standard response shape

```json
{
  "success": true,
  "message": "Student created successfully",
  "data": {
    "student_id": 1004,
    "name": "Sample Student"
  }
}
```

## Frontend field mapping

The form fields in `src/data/modules.js` are based on the supplied SQL column names. Foreign-key fields currently accept IDs as text/number inputs in the mock UI. In a later integration phase, they can be replaced with dropdowns populated from related records.
