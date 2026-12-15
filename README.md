# Student-Management-System
This is our AICT theory first project.

Frontend: HTML + Tailwind + JS | Backend: PHP | Database: MySQL

## Setup (XAMPP / WAMP)
1. Apache + MySQL start karein.
2. phpMyAdmin -> Import -> `database.sql`
3. Poora folder `htdocs/student-app/` me rakhein.
4. `api/config.php` me DB user/password check karein (default: root, khali).
5. Browser: http://localhost/student-app/frontend/index.html

## Form field -> Database column
| Form field | JSON key | MySQL column | Rule |
|---|---|---|---|
| Student Name | `name` | `student_name` | required |
| Student ID | `id` | `student_id` | required, unique, edit me lock |
| Student Email | `email` | `student_email` | valid email, unique |
| Program | `program` | `program` | required |
| Semester | `semester` | `semester` | 1 - 8 |
| Course | `course` | `course` | 1 - 10 |
| Attendance | `attendance` | `attendance` | 0 - 100 (%) |

## API (`api/students.php`)
- `GET`  -> sab students
- `POST` -> add student
- `PUT ?id=FA26-BSCS-0120` -> update
- `DELETE ?id=FA26-BSCS-0120` -> delete
