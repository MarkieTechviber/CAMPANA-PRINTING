<?php

require_once __DIR__ . '/../config/bootstrap.php';

require_role('admin');
$user = require_auth();

$data = input();
$orderId = (int)($data['order_id'] ?? 0);
$note = trim((string)($data['note'] ?? 'Payment marked paid at pickup / counter.'));

if ($orderId <= 0) {
    respond(['error' => 'Order is required.'], 422);
}

if (strlen($note) > 1000) {
    respond(['error' => 'Payment note is too long.'], 422);
}

$pdo = db();
$order = fetch_order($pdo, $orderId);

if (!$order) {
    respond(['error' => 'Order not found.'], 404);
}

if ((string)$order['status'] === 'Cancelled') {
    respond(['error' => 'Cancelled orders cannot be marked paid.'], 422);
}

$pdo->beginTransaction();
try {
    $pdo->prepare('UPDATE orders SET payment_status = ? WHERE id = ?')->execute(['Paid', $orderId]);
    add_status_history($pdo, $orderId, (string)$order['status'], $note, (int)$user['id']);
    $pdo->commit();
    respond(['message' => 'Payment marked as paid.']);
} catch (Throwable $error) {
    $pdo->rollBack();
    respond(['error' => 'Unable to mark payment as paid.'], 500);
}
