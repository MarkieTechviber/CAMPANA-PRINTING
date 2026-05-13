<?php

require_once __DIR__ . '/../config/bootstrap.php';

$user = require_auth();
$orderId = (int)($_POST['order_id'] ?? 0);
$method = trim((string)($_POST['method'] ?? ''));
$reference = trim((string)($_POST['reference_number'] ?? ''));
$clientId = (int)$user['id'];

if ($user['role'] !== 'client') {
    respond(['error' => 'Only clients can submit payment proof.'], 403);
}

if ($orderId <= 0 || $method === '' || $reference === '') {
    respond(['error' => 'Order, method, and reference number are required.'], 422);
}

if (strlen($method) > 80 || strlen($reference) > 120) {
    respond(['error' => 'Payment method or reference number is too long.'], 422);
}

if (empty($_FILES['proof_file'])) {
    respond(['error' => 'Payment proof file is required.'], 422);
}

$pdo = db();
$order = fetch_order($pdo, $orderId);

if (!$order) {
    respond(['error' => 'Order not found.'], 404);
}

assert_order_access($order, $user);

if ((string)$order['payment_method'] === 'Pay In Store') {
    respond(['error' => 'This order is set to pay in store. Online proof is not needed.'], 422);
}

if (in_array((string)$order['status'], ['Completed / Released', 'Cancelled'], true)) {
    respond(['error' => 'Payment proof can no longer be uploaded for this order.'], 422);
}

$fileInfo = validate_uploaded_file(
    $_FILES['proof_file'],
    ['pdf', 'jpg', 'jpeg', 'png', 'webp'],
    ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
    MAX_PAYMENT_UPLOAD_BYTES
);

$storedName = store_uploaded_file($fileInfo, 'payment_' . $orderId . '_');
$target = upload_dir() . '/' . $storedName;

$pdo->beginTransaction();

try {
    $fileStmt = $pdo->prepare(
        'INSERT INTO uploaded_files (order_id, original_name, stored_name, mime_type, file_size) VALUES (?, ?, ?, ?, ?)'
    );
    $fileStmt->execute([$orderId, $fileInfo['original_name'], $storedName, $fileInfo['mime_type'], $fileInfo['size']]);
    $proofFileId = (int)$pdo->lastInsertId();

    $stmt = $pdo->prepare(
        'INSERT INTO payments (order_id, method, reference_number, proof_file_id, status) VALUES (?, ?, ?, ?, ?)'
    );
    $stmt->execute([$orderId, $method, $reference, $proofFileId, 'Pending Verification']);

    $pdo->prepare('UPDATE orders SET payment_status = ?, payment_method = ? WHERE id = ?')
        ->execute(['Pending Verification', 'Pay Online', $orderId]);
    add_status_history($pdo, $orderId, (string)$order['status'], 'Payment proof uploaded by client. Staff will review it.', $clientId);

    $pdo->commit();
    respond(['message' => 'Payment proof submitted.'], 201);
} catch (Throwable $error) {
    $pdo->rollBack();
    if (is_file($target)) {
        unlink($target);
    }
    respond(['error' => 'Payment proof could not be saved.'], 500);
}
