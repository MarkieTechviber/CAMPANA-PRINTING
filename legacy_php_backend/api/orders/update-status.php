<?php

require_once __DIR__ . '/../config/bootstrap.php';

require_role('admin');
$user = require_auth();

$data = input();
$orderId = (int)($data['order_id'] ?? 0);
$status = trim((string)($data['status'] ?? ''));
$note = trim((string)($data['note'] ?? 'Status updated by staff.'));
$actorId = (int)$user['id'];

$validStatuses = array_keys(allowed_status_transitions());

if ($orderId <= 0 || $status === '') {
    respond(['error' => 'Order and status are required.'], 422);
}

if (!in_array($status, $validStatuses, true)) {
    respond(['error' => 'Unknown order status.'], 422);
}

if (strlen($note) > 1000) {
    respond(['error' => 'Status note is too long.'], 422);
}

$pdo = db();
$order = fetch_order($pdo, $orderId);

if (!$order) {
    respond(['error' => 'Order not found.'], 404);
}

assert_status_transition((string)$order['status'], $status);
$claimCode = $status === 'Ready for Pickup' ? ((string)($order['claim_code'] ?? '') ?: create_claim_code($orderId)) : null;
$pdo->beginTransaction();

try {
    if ($claimCode) {
        $stmt = $pdo->prepare('UPDATE orders SET status = ?, claim_code = ? WHERE id = ?');
        $stmt->execute([$status, $claimCode, $orderId]);
    } else {
        $stmt = $pdo->prepare('UPDATE orders SET status = ? WHERE id = ?');
        $stmt->execute([$status, $orderId]);
    }

    add_status_history($pdo, $orderId, $status, $note, $actorId);
    $pdo->commit();
    respond(['message' => 'Order status updated.']);
} catch (Throwable $error) {
    $pdo->rollBack();
    respond(['error' => 'Unable to update order status.'], 500);
}
