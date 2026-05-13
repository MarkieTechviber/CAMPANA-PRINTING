<?php

require_once __DIR__ . '/../config/bootstrap.php';

$user = require_auth();
$data = input();
$orderId = (int)($data['order_id'] ?? 0);
$clientId = (int)$user['id'];
$rating = (int)($data['rating'] ?? 0);
$orderCorrect = (int)(bool)($data['order_correct'] ?? true);
$readyOnTime = (int)(bool)($data['ready_on_time'] ?? true);
$comment = trim((string)($data['comment'] ?? ''));

if ($user['role'] !== 'client') {
    respond(['error' => 'Only clients can submit feedback.'], 403);
}

if ($orderId <= 0 || $clientId <= 0 || $rating < 1 || $rating > 5) {
    respond(['error' => 'Order, client, and 1 to 5 rating are required.'], 422);
}

$pdo = db();
$stmt = $pdo->prepare('SELECT client_id, status FROM orders WHERE id = ?');
$stmt->execute([$orderId]);
$order = $stmt->fetch();

if (!$order) {
    respond(['error' => 'Order not found.'], 404);
}

if ((int)$order['client_id'] !== $clientId) {
    respond(['error' => 'Forbidden'], 403);
}

if ($order['status'] !== 'Completed / Released') {
    respond(['error' => 'Feedback is only available after release.'], 422);
}

$stmt = $pdo->prepare(
    'INSERT INTO feedback (order_id, rating, order_correct, ready_on_time, comment)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE rating = VALUES(rating), order_correct = VALUES(order_correct),
       ready_on_time = VALUES(ready_on_time), comment = VALUES(comment)'
);
$stmt->execute([$orderId, $rating, $orderCorrect, $readyOnTime, $comment]);

respond(['message' => 'Feedback saved.'], 201);
