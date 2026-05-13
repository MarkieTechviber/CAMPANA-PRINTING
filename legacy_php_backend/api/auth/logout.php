<?php

require_once __DIR__ . '/../config/bootstrap.php';

$token = bearer_token();

if ($token) {
    $stmt = db()->prepare('DELETE FROM sessions WHERE token_hash = ?');
    $stmt->execute([hash('sha256', $token)]);
}

respond(['message' => 'Logged out.']);
