<?php

require_once __DIR__ . '/../config/bootstrap.php';

$user = require_auth();
$data = input();
$orderId = (int)($data['order_id'] ?? 0);
$clientId = (int)$user['id'];

if ($user['role'] !== 'client') {
    respond(['error' => 'Only clients can approve quotations.'], 403);
}

if ($orderId <= 0 || $clientId <= 0) {
    respond(['error' => 'Order and client are required.'], 422);
}

$pdo = db();
$order = fetch_order($pdo, $orderId);

if (!$order) {
    respond(['error' => 'Order not found.'], 404);
}

assert_order_access($order, $user);

assert_status_transition((string)$order['status'], 'Waiting for Payment');

$pdo->beginTransaction();

try {
    $pdo->prepare('UPDATE quotations SET approved_at = NOW() WHERE order_id = ? ORDER BY id DESC LIMIT 1')
        ->execute([$orderId]);
    $pdo->prepare('UPDATE orders SET status = ? WHERE id = ?')
        ->execute(['Waiting for Payment', $orderId]);
    add_status_history($pdo, $orderId, 'Waiting for Payment', 'Quotation approved by client.', $clientId);

    $pdo->commit();
    respond(['message' => 'Quotation approved.']);
} catch (Throwable $error) {
    $pdo->rollBack();
    respond(['error' => $error->getMessage()], 500);
}
