<?php

require_once __DIR__ . '/../config/bootstrap.php';

$user = require_auth();
$fileId = (int)($_GET['file_id'] ?? 0);

if ($fileId <= 0) {
    respond(['error' => 'File is required.'], 422);
}

$pdo = db();
$stmt = $pdo->prepare(
    'SELECT uploaded_files.*, orders.client_id
     FROM uploaded_files
     JOIN orders ON orders.id = uploaded_files.order_id
     WHERE uploaded_files.id = ?
     LIMIT 1'
);
$stmt->execute([$fileId]);
$file = $stmt->fetch();

if (!$file) {
    respond(['error' => 'File not found.'], 404);
}

assert_order_access(['client_id' => $file['client_id']], $user);

$base = realpath(upload_dir());
$path = realpath(upload_dir() . '/' . $file['stored_name']);

if (!$base || !$path || strpos($path, $base) !== 0 || !is_file($path)) {
    respond(['error' => 'Stored file is missing.'], 404);
}

header_remove('Content-Type');
header('Content-Type: ' . $file['mime_type']);
header('Content-Length: ' . filesize($path));
header('Content-Disposition: attachment; filename="' . addslashes((string)$file['original_name']) . '"');
readfile($path);
exit;
