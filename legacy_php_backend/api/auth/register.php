<?php

require_once __DIR__ . '/../config/bootstrap.php';

$data = input();
$fullName = trim((string)($data['full_name'] ?? ''));
$email = trim((string)($data['email'] ?? ''));
$password = (string)($data['password'] ?? '');
$contact = trim((string)($data['contact_number'] ?? ''));

// Public registration must only create client accounts.
// Staff/admin accounts should be created manually in the database or through a future admin-only staff manager.
$role = 'client';

if ($fullName === '' || $email === '' || strlen($password) < 8) {
    respond(['error' => 'Name, email, and an 8-character password are required.'], 422);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(['error' => 'Please enter a valid email address.'], 422);
}

if (strlen($fullName) > 160 || strlen($email) > 180 || strlen($contact) > 40) {
    respond(['error' => 'One or more fields are too long.'], 422);
}

$pdo = db();
try {
    $stmt = $pdo->prepare(
        'INSERT INTO users (full_name, email, password_hash, contact_number, role) VALUES (?, ?, ?, ?, ?)'
    );
    $stmt->execute([$fullName, $email, password_hash($password, PASSWORD_DEFAULT), $contact, $role]);
} catch (PDOException $error) {
    respond(['error' => 'A user with this email already exists.'], 409);
}

$userId = (int)$pdo->lastInsertId();
$token = create_session($pdo, $userId);

respond([
    'user' => [
        'id' => $userId,
        'full_name' => $fullName,
        'email' => $email,
        'contact_number' => $contact,
        'role' => $role,
    ],
    'token' => $token,
    'message' => 'Client account created.',
], 201);
