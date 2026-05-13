<?php

require_once __DIR__ . '/../config/bootstrap.php';

require_role('admin');
$user = require_auth();

$data = input();
$orderId = (int)($data['order_id'] ?? 0);
$amount = (float)($data['amount'] ?? 0);
$notes = trim((string)($data['notes'] ?? ''));
$adminId = (int)$user['id'];

if ($orderId <= 0 || $amount <= 0) {
    respond(['error' => 'Order and amount are required.'], 422);
}

$pdo = db();
$order = fetch_order($pdo, $orderId);

if (!$order) {
    respond(['error' => 'Order not found.'], 404);
}

assert_status_transition((string)$order['status'], 'Waiting for Approval');
$pdo->beginTransaction();

try {
    $stmt = $pdo->prepare('INSERT INTO quotations (order_id, amount, notes, sent_by) VALUES (?, ?, ?, ?)');
    $stmt->execute([$orderId, $amount, $notes, $adminId]);

    $pdo->prepare('UPDATE orders SET status = ? WHERE id = ?')->execute(['Waiting for Approval', $orderId]);
    add_status_history($pdo, $orderId, 'Waiting for Approval', 'Quotation sent by staff.', $adminId);

    $pdo->commit();
    respond(['message' => 'Quotation sent.'], 201);
} catch (Throwable $error) {
    $pdo->rollBack();
    respond(['error' => $error->getMessage()], 500);
}
