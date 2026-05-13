<?php

require_once __DIR__ . '/../config/bootstrap.php';

$user = require_auth();
$data = input();
$orderId = (int)($data['order_id'] ?? 0);
$clientId = (int)$user['id'];
$message = trim((string)($data['message'] ?? 'Client submitted corrected details or files.'));

if ($user['role'] !== 'client') {
    respond(['error' => 'Only clients can return corrected order details.'], 403);
}

if ($orderId <= 0 || $clientId <= 0) {
    respond(['error' => 'Order and client are required.'], 422);
}

if (strlen($message) > 2000) {
    respond(['error' => 'Message is too long.'], 422);
}

$pdo = db();
$order = fetch_order($pdo, $orderId);

if (!$order) {
    respond(['error' => 'Order not found.'], 404);
}

assert_order_access($order, $user);

if ((string)$order['status'] !== 'Needs Customer Action') {
    respond(['error' => 'This order is not waiting for customer clarification.'], 422);
}

$historyStmt = $pdo->prepare(
    "SELECT status FROM status_history
     WHERE order_id = ? AND status <> 'Needs Customer Action'
     ORDER BY created_at DESC, id DESC
     LIMIT 1"
);
$historyStmt->execute([$orderId]);
$previousStatus = (string)($historyStmt->fetchColumn() ?: 'Pending Review');
$resumeStatus = in_array($previousStatus, ['In Production', 'Quality Check', 'Needs Revision / Rework'], true)
    ? 'In Production'
    : 'Pending Review';

assert_status_transition((string)$order['status'], $resumeStatus);

$pdo->beginTransaction();

try {
    $pdo->prepare('UPDATE orders SET status = ? WHERE id = ?')->execute([$resumeStatus, $orderId]);
    $pdo->prepare('INSERT INTO messages (order_id, sender_id, body) VALUES (?, ?, ?)')
        ->execute([$orderId, $clientId, $message]);
    add_status_history($pdo, $orderId, $resumeStatus, 'Client sent corrected details or clarification.', $clientId);

    $pdo->commit();
    respond(['message' => 'Order returned to staff review.']);
} catch (Throwable $error) {
    $pdo->rollBack();
    respond(['error' => 'Unable to return order to staff.'], 500);
}
