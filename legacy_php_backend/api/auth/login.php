<?php

require_once __DIR__ . '/../config/bootstrap.php';

$data = input();
$email = trim((string)($data['email'] ?? ''));
$password = (string)($data['password'] ?? '');

if ($email === '' || $password === '') {
    respond(['error' => 'Email and password are required.'], 422);
}

$stmt = db()->prepare('SELECT id, full_name, email, contact_number, role, password_hash FROM users WHERE email = ? LIMIT 1');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    respond(['error' => 'Invalid login details.'], 401);
}

unset($user['password_hash']);
$token = create_session(db(), (int)$user['id']);
respond(['user' => $user, 'token' => $token]);
