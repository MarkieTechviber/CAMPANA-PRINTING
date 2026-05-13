<?php

require_once __DIR__ . '/../config/bootstrap.php';

require_role('admin');
$user = require_auth();

$data = input();
$orderId = (int)($data['order_id'] ?? 0);
$adminId = (int)$user['id'];
$note = trim((string)($data['note'] ?? ''));

if ($orderId <= 0 || $adminId <= 0 || $note === '') {
    respond(['error' => 'Order, admin, and note are required.'], 422);
}

if (strlen($note) > 2000) {
    respond(['error' => 'Internal note is too long.'], 422);
}

$order = fetch_order(db(), $orderId);
if (!$order) {
    respond(['error' => 'Order not found.'], 404);
}

$stmt = db()->prepare('INSERT INTO internal_notes (order_id, admin_id, note) VALUES (?, ?, ?)');
$stmt->execute([$orderId, $adminId, $note]);

respond(['id' => db()->lastInsertId(), 'message' => 'Internal note saved.'], 201);