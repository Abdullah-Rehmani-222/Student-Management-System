<?php
// Single endpoint jo frontend (script.js) use karta hai:
//   GET    students.php          -> sab students (array)
//   POST   students.php          -> naya student add
//   PUT    students.php?id=XXXX  -> student update
//   DELETE students.php?id=XXXX  -> student delete
require __DIR__ . '/config.php';

// Frontend ke field names:  id, name, email, program, semester, course, attendance
function clean_student($d, &$error) {
    $s = [
        'id'         => trim((string)($d['id'] ?? '')),          // Student ID
        'name'       => trim((string)($d['name'] ?? '')),        // Student Name
        'email'      => trim((string)($d['email'] ?? '')),       // Student Email
        'program'    => trim((string)($d['program'] ?? '')),     // Program
        'semester'   => $d['semester'] ?? null,                  // Semester (1-8)
        'course'     => $d['course'] ?? null,                    // Course (1-10)
        'attendance' => $d['attendance'] ?? null,                // Attendance % (0-100)
    ];
    if ($s['id'] === '' || strlen($s['id']) > 30)      { $error = 'Student ID is required (max 30 characters)'; return null; }
    if ($s['name'] === '' || strlen($s['name']) > 100) { $error = 'Student Name is required (max 100 characters)'; return null; }
    if (!filter_var($s['email'], FILTER_VALIDATE_EMAIL) || strlen($s['email']) > 150) { $error = 'Student Email is not valid'; return null; }
    if ($s['program'] === '' || strlen($s['program']) > 100) { $error = 'Program is required'; return null; }
    if (filter_var($s['semester'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 8]]) === false)  { $error = 'Semester must be between 1 and 8'; return null; }
    if (filter_var($s['course'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 10]]) === false)  { $error = 'Course must be between 1 and 10'; return null; }
    if (!is_numeric($s['attendance']) || $s['attendance'] < 0 || $s['attendance'] > 100) { $error = 'Attendance must be between 0 and 100'; return null; }
    $s['semester']   = (int)$s['semester'];
    $s['course']     = (int)$s['course'];
    $s['attendance'] = (float)$s['attendance'];
    return $s;
}

try {
    switch ($_SERVER['REQUEST_METHOD']) {

        // ---------- GET: sab students ----------
        case 'GET':
            $rows = $pdo->query(
                'SELECT student_id AS id, student_name AS name, student_email AS email,
                        program, semester, course, attendance
                 FROM students ORDER BY created_at DESC, id DESC'
            )->fetchAll();
            foreach ($rows as &$r) {
                $r['semester']   = (int)$r['semester'];
                $r['course']     = (int)$r['course'];
                $r['attendance'] = (float)$r['attendance'];
            }
            respond(200, $rows);

        // ---------- POST: add student ----------
        case 'POST':
            $s = clean_student(input(), $error);
            if (!$s) respond(422, ['message' => $error]);

            $chk = $pdo->prepare('SELECT COUNT(*) FROM students WHERE student_id = ? OR student_email = ?');
            $chk->execute([$s['id'], $s['email']]);
            if ($chk->fetchColumn() > 0) respond(409, ['message' => 'Student ID or Email already exists']);

            $pdo->prepare(
                'INSERT INTO students (student_id, student_name, student_email, program, semester, course, attendance)
                 VALUES (?,?,?,?,?,?,?)'
            )->execute([$s['id'], $s['name'], $s['email'], $s['program'], $s['semester'], $s['course'], $s['attendance']]);
            respond(201, $s);

        // ---------- PUT: update student (?id=...) ----------
        case 'PUT':
            $id = trim((string)($_GET['id'] ?? ''));
            if ($id === '') respond(422, ['message' => 'Student ID is missing in URL (?id=)']);

            $body = input();
            $body['id'] = $id;                       // ID change nahi hoti
            $s = clean_student($body, $error);
            if (!$s) respond(422, ['message' => $error]);

            $exists = $pdo->prepare('SELECT id FROM students WHERE student_id = ?');
            $exists->execute([$id]);
            $pk = $exists->fetchColumn();
            if (!$pk) respond(404, ['message' => 'Student not found']);

            $dup = $pdo->prepare('SELECT COUNT(*) FROM students WHERE student_email = ? AND id <> ?');
            $dup->execute([$s['email'], $pk]);
            if ($dup->fetchColumn() > 0) respond(409, ['message' => 'This email belongs to another student']);

            $pdo->prepare(
                'UPDATE students SET student_name=?, student_email=?, program=?, semester=?, course=?, attendance=?
                 WHERE id=?'
            )->execute([$s['name'], $s['email'], $s['program'], $s['semester'], $s['course'], $s['attendance'], $pk]);
            respond(200, $s);

        // ---------- DELETE: delete student (?id=...) ----------
        case 'DELETE':
            $id = trim((string)($_GET['id'] ?? ''));
            if ($id === '') respond(422, ['message' => 'Student ID is missing in URL (?id=)']);

            $st = $pdo->prepare('DELETE FROM students WHERE student_id = ?');
            $st->execute([$id]);
            if ($st->rowCount() === 0) respond(404, ['message' => 'Student not found']);
            respond(200, ['message' => 'Student deleted']);

        default:
            respond(405, ['message' => 'Method not allowed']);
    }
} catch (PDOException $e) {
    if ($e->getCode() === '23000') respond(409, ['message' => 'Student ID or Email already exists']);
    respond(500, ['message' => 'Server error']);
}
