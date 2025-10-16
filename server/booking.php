<?php
// booking.php
// Accepts JSON or x-www-form-urlencoded/form-data POSTs.
// Requires db.php which sets $pdo.

require_once 'db.php';

// Allow CORS in dev (adjust domain in production)
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Accept");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit; // Preflight
}

header('Content-Type: application/json; charset=utf-8');

// Read input: prefer JSON body, fallback to $_POST
$raw = file_get_contents('php://input');
$data = null;

if (!empty($raw)) {
    $maybe = json_decode($raw, true);
    if (json_last_error() === JSON_ERROR_NONE && is_array($maybe)) {
        $data = $maybe;
    }
}

if ($data === null) {
    // fallback to form POST
    $data = $_POST;
}

// Simple server-side validation
$customerName  = isset($data['customerName']) ? trim($data['customerName']) : '';
$customerEmail = isset($data['customerEmail']) ? trim($data['customerEmail']) : '';
$phoneModel    = isset($data['phoneModel']) ? trim($data['phoneModel']) : '';
$phoneColor    = isset($data['phoneColor']) ? trim($data['phoneColor']) : null;
$phoneCapacity = isset($data['phoneCapacity']) ? trim($data['phoneCapacity']) : null;
$extraInfo     = isset($data['extraInfo']) ? trim($data['extraInfo']) : null;

$errors = [];

if ($customerName === '') {
    $errors[] = 'customerName is required.';
}
if ($customerEmail === '') {
    $errors[] = 'customerEmail is required.';
} elseif (!filter_var($customerEmail, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'customerEmail is not a valid email.';
}
if ($phoneModel === '') {
    $errors[] = 'phoneModel is required.';
}

if (!empty($errors)) {
    http_response_code(400);
    echo json_encode(['message' => 'Booking failed. Required fields missing or invalid.', 'errors' => $errors]);
    exit;
}

// Insert into DB using prepared statements
try {
    $stmt = $pdo->prepare("
        INSERT INTO bookings (customer_name, customer_email, phone_model, phone_color, phone_capacity, extra_info)
        VALUES (:customer_name, :customer_email, :phone_model, :phone_color, :phone_capacity, :extra_info)
    ");

    $stmt->execute([
        ':customer_name'  => $customerName,
        ':customer_email' => $customerEmail,
        ':phone_model'    => $phoneModel,
        ':phone_color'    => $phoneColor,
        ':phone_capacity' => $phoneCapacity,
        ':extra_info'     => $extraInfo,
    ]);

    $insertId = $pdo->lastInsertId();

    http_response_code(201);
    echo json_encode([
        'message' => 'Booking confirmed successfully!',
        'bookingDetails' => [
            'id' => (int)$insertId,
            'customerName' => $customerName,
            'customerEmail' => $customerEmail,
            'phoneModel' => $phoneModel,
            'phoneColor' => $phoneColor,
            'phoneCapacity' => $phoneCapacity,
            'extraInfo' => $extraInfo
        ]
    ]);
} catch 