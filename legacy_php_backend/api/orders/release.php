<?php

require_once __DIR__ . '/../config/bootstrap.php';

require_role('admin');
$user = require_auth();

$data = input();
$orderId = (int)($data['order_id'] ?? 0);
$adminId = (int)$user['id'];

if ($orderId <= 0) {
    respond(['error' => 'Order is required.'], 422);
}

$pdo = db();
$order = fetch_order($pdo, $orderId);

if (!$order) {
    respond(['error' => 'Order not found.'], 404);
}

assert_status_transition((string)$order['status'], 'Completed / Released');
$pdo->beginTransaction();

try {
    $pdo->prepare('UPDATE orders SET status = ?, payment_status = ? WHERE id = ?')
        ->execute(['Completed / Released', 'Paid', $orderId]);
    add_status_history($pdo, $orderId, 'Completed / Released', 'Order released to client.', $adminId);

    $pdo->commit();
    respond(['message' => 'Order released.']);
} catch (Throwable $error) {
    $pdo->rollBack();
    respond(['error' => $error->getMessage()], 500);
}
