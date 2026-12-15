-- Student Management System - MySQL Database
CREATE DATABASE IF NOT EXISTS student_management
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE student_management;

CREATE TABLE IF NOT EXISTS students (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  student_id    VARCHAR(30)  NOT NULL UNIQUE,        -- Student ID   (form: id)         e.g. FA26-BSCS-0120
  student_name  VARCHAR(100) NOT NULL,               -- Student Name (form: name)
  student_email VARCHAR(150) NOT NULL UNIQUE,        -- Student Email(form: email)
  program       VARCHAR(100) NOT NULL,               -- Program      (form: program)    e.g. BS(Computer Science)
  semester      TINYINT UNSIGNED NOT NULL,           -- Semester     (form: semester)   1-8
  course        TINYINT UNSIGNED NOT NULL,           -- Course       (form: course)     1-10
  attendance    DECIMAL(5,2)     NOT NULL,           -- Attendance % (form: attendance) 0-100
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_semester   CHECK (semester   BETWEEN 1 AND 8),
  CONSTRAINT chk_course     CHECK (course     BETWEEN 1 AND 10),
  CONSTRAINT chk_attendance CHECK (attendance BETWEEN 0 AND 100)
) ENGINE=InnoDB;

-- Demo data (frontend ke mock students)
INSERT IGNORE INTO students (student_id, student_name, student_email, program, semester, course, attendance) VALUES
('FA26-BSCS-0134', 'Abdullah farooq', 'abdullah@example.com', 'BS(Computer Science)', 1, 5, 85),
('FA26-BSCS-0140', 'Saad Azam',       'saad@example.com',     'BS(Computer Science)', 1, 5, 90);
