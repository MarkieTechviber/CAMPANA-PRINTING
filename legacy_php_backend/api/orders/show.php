<?php

require_once __DIR__ . '/../config/bootstrap.php';

$user = require_auth();
$orderId = (int)($_GET['order_id'] ?? 0);

if ($orderId <= 0) {
    respond(['error' => 'Order is required.'], 422);
}

$pdo = db();
$stmt = $pdo->prepare(
    'SELECT orders.*, users.full_name AS client_name, users.email AS client_email,
            users.contact_number AS client_contact, services.name AS service_name
     FROM orders
     JOIN users ON users.id = orders.client_id
     JOIN services ON services.id = orders.service_id
     WHERE orders.id = ?'
);
$stmt->execute([$orderId]);
$order = $stmt->fetch();

if (!$order) {
    respond(['error' => 'Order not found.'], 404);
}

assert_order_access($order, $user);

$childQueries = [
    'items' => 'SELECT option_key, option_label, option_value FROM order_items WHERE order_id = ?',
    'files' => 'SELECT id, original_name, stored_name, mime_type, file_size, uploaded_at FROM uploaded_files WHERE order_id = ? ORDER BY uploaded_at DESC',
    'quotations' => 'SELECT amount, notes, approved_at, created_at FROM quotations WHERE order_id = ? ORDER BY created_at DESC',
    'payments' => 'SELECT payments.method, payments.reference_number, payments.status, payments.verified_at, payments.created_at, uploaded_files.original_name AS proof_file_name, uploaded_files.id AS proof_file_id
                   FROM payments
                   LEFT JOIN uploaded_files ON uploaded_files.id = payments.proof_file_id
                   WHERE payments.order_id = ?
                   ORDER BY payments.created_at DESC',
    'messages' => 'SELECT messages.id, users.role AS sender_role, users.full_name AS sender_name, messages.body, messages.created_at FROM messages JOIN users ON users.id = messages.sender_id WHERE order_id = ? ORDER BY messages.created_at',
    'history' => 'SELECT status_history.status, status_history.note, users.role AS actor_role, status_history.created_at FROM status_history JOIN users ON users.id = status_history.actor_id WHERE order_id = ? ORDER BY status_history.created_at',
    'feedback' => 'SELECT rating, order_correct, ready_on_time, comment, created_at FROM feedback WHERE order_id = ? LIMIT 1',
];

if (($user['role'] ?? '') === 'admin') {
    $childQueries['internal_notes'] = 'SELECT internal_notes.note, users.full_name AS admin_name, internal_notes.created_at FROM internal_notes JOIN users ON users.id = internal_notes.admin_id WHERE order_id = ? ORDER BY internal_notes.created_at DESC';
} else {
    $order['internal_notes'] = [];
}

foreach ($childQueries as $key => $sql) {
    $childStmt = $pdo->prepare($sql);
    $childStmt->execute([$orderId]);
    $order[$key] = $childStmt->fetchAll();
}

respond(['order' => $order]);
