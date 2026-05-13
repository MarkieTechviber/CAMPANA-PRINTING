<?php

require_once __DIR__ . '/../config/bootstrap.php';

$user = require_auth();
$data = input();
$orderId = (int)($data['order_id'] ?? 0);
$reason = trim((string)($data['reason'] ?? 'Order cancelled.'));
$userId = (int)$user['id'];
$role = (string)$user['role'];

if ($orderId <= 0 || $userId <= 0) {
    respond(['error' => 'Order and user are required.'], 422);
}

$pdo = db();
$stmt = $pdo->prepare('SELECT client_id, status FROM orders WHERE id = ?');
$stmt->execute([$orderId]);
$order = $stmt->fetch();

if (!$order) {
    respond(['error' => 'Order not found.'], 404);
}

if ($role !== 'admin' && (int)$order['client_id'] !== $userId) {
    respond(['error' => 'Forbidden'], 403);
}

assert_status_transition((string)$order['status'], 'Cancelled');

$allowedClientStatuses = ['Pending Review', 'Needs Customer Action', 'Waiting for Approval', 'Waiting for Payment'];
if ($role !== 'admin' && !in_array($order['status'], $allowedClientStatuses, true)) {
    respond(['error' => 'This order can no longer be cancelled by the client.'], 422);
}

$pdo->beginTransaction();

try {
    $pdo->prepare('UPDATE orders SET status = ? WHERE id = ?')->execute(['Cancelled', $orderId]);
    add_status_history($pdo, $orderId, 'Cancelled', $reason, $userId);

    $pdo->commit();
    respond(['message' => 'Order cancelled.']);
} catch (Throwable $error) {
    $pdo->rollBack();
    respond(['error' => $error->getMessage()], 500);
}
