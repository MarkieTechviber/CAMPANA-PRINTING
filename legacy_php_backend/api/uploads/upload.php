<?php

require_once __DIR__ . '/../config/bootstrap.php';

$user = require_auth();
$orderId = (int)($_POST['order_id'] ?? 0);

if ($orderId <= 0 || empty($_FILES['file'])) {
    respond(['error' => 'Order and file are required.'], 422);
}

$order = fetch_order(db(), $orderId);

if (!$order) {
    respond(['error' => 'Order not found.'], 404);
}

assert_order_access($order, $user);

if (in_array((string)$order['status'], ['Completed / Released', 'Cancelled'], true)) {
    respond(['error' => 'Files can no longer be added to this order.'], 422);
}

$fileInfo = validate_uploaded_file(
    $_FILES['file'],
    ['pdf', 'docx', 'pptx', 'jpg', 'jpeg', 'png'],
    [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'image/jpeg',
        'image/png',
    ],
    MAX_ORDER_UPLOAD_BYTES
);

$storedName = store_uploaded_file($fileInfo, 'order_' . $orderId . '_');

$stmt = db()->prepare(
    'INSERT INTO uploaded_files (order_id, original_name, stored_name, mime_type, file_size) VALUES (?, ?, ?, ?, ?)'
);
$stmt->execute([$orderId, $fileInfo['original_name'], $storedName, $fileInfo['mime_type'], $fileInfo['size']]);

respond(['id' => db()->lastInsertId(), 'stored_name' => $storedName], 201);
