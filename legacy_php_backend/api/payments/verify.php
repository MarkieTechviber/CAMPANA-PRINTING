<?php

require_once __DIR__ . '/../config/bootstrap.php';

require_role('admin');
$user = require_auth();

$data = input();
$orderId = (int)($data['order_id'] ?? 0);
$approved = (bool)($data['approved'] ?? false);
$customNote = trim((string)($data['note'] ?? ''));
$adminId = (int)$user['id'];

if ($orderId <= 0) {
    respond(['error' => 'Order is required.'], 422);
}

if (strlen($customNote) > 1000) {
    respond(['error' => 'Payment note is too long.'], 422);
}

$pdo = db();
$order = fetch_order($pdo, $orderId);

if (!$order) {
    respond(['error' => 'Order not found.'], 404);
}

$paymentStmt = $pdo->prepare('SELECT id FROM payments WHERE order_id = ? ORDER BY id DESC LIMIT 1');
$paymentStmt->execute([$orderId]);
$payment = $paymentStmt->fetch();

if (!$payment) {
    respond(['error' => 'No payment proof was found for this order.'], 404);
}

$pdo->beginTransaction();

try {
    $paymentStatus = $approved ? 'Paid' : 'Rejected';
    $note = $customNote !== '' ? $customNote : ($approved
        ? 'Payment verified by staff.'
        : 'Payment proof rejected. Client may upload a corrected proof.');

    $pdo->prepare('UPDATE payments SET status = ?, verified_by = ?, verified_at = NOW() WHERE id = ?')
        ->execute([$paymentStatus, $adminId, (int)$payment['id']]);
    $pdo->prepare('UPDATE orders SET payment_status = ? WHERE id = ?')
        ->execute([$paymentStatus, $orderId]);
    add_status_history($pdo, $orderId, (string)$order['status'], $note, $adminId);

    $pdo->commit();
    respond(['message' => 'Payment reviewed.']);
} catch (Throwable $error) {
    $pdo->rollBack();
    respond(['error' => 'Unable to review payment.'], 500);
}
