<?php
// ---------- Database settings (apne hisaab se change karein) ----------
$DB_HOST = 'localhost';
$DB_NAME = 'student_management';
$DB_USER = 'root';
$DB_PASS = '';

// ---------- Helpers ----------
function respond($code, $data) {
    http_response_code($code);
    echo json_encode($data);
    exit;
}

// JSON body padhta hai (POST / PUT ke liye)
function input() {
    $json = json_decode(file_get_contents('php://input'), true);
    return is_array($json) ? $json : $_POST;
}

// ---------- Headers ----------
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

// ---------- PDO connection ----------
try {
    $pdo = new PDO("mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4", $DB_USER, $DB_PASS, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
} catch (PDOException $e) {
    respond(500, ['message' => 'Database connection failed. config.php aur database.sql check karein']);
}
