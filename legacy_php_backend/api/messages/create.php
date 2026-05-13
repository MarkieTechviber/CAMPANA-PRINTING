<?php

require_once __DIR__ . '/../config/bootstrap.php';

$user = require_auth();
$data = input();
$orderId = (int)($data['order_id'] ?? 0);
$senderId = (int)$user['id'];
$body = trim((string)($data['body'] ?? ''));

if ($orderId <= 0 || $senderId <= 0 || $body === '') {
    respond(['error' => 'Order, sender, and message are required.'], 422);
}

if (strlen($body) > 2000) {
    respond(['error' => 'Message is too long.'], 422);
}

$order = fetch_order(db(), $orderId);

if (!$order) {
    respond(['error' => 'Order not found.'], 404);
}

assert_order_access($order, $user);

$stmt = db()->prepare('INSERT INTO messages (order_id, sender_id, body) VALUES (?, ?, ?)');
$stmt->execute([$orderId, $senderId, $body]);

respond(['id' => db()->lastInsertId(), 'message' => 'Message sent.'], 201);