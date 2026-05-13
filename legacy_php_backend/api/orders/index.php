<?php

require_once __DIR__ . '/../config/bootstrap.php';

$pdo = db();
$user = require_auth();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $role = (string)$user['role'];
    $userId = (int)$user['id'];

    if ($role === 'admin') {
        $stmt = $pdo->query(
            'SELECT orders.*, users.full_name AS client_name, users.email AS client_email, users.contact_number AS client_contact, services.name AS service_name,
                    (SELECT amount FROM quotations WHERE quotations.order_id = orders.id ORDER BY id DESC LIMIT 1) AS quotation_amount,
                    (SELECT notes FROM quotations WHERE quotations.order_id = orders.id ORDER BY id DESC LIMIT 1) AS quotation_notes,
                    (SELECT created_at FROM quotations WHERE quotations.order_id = orders.id ORDER BY id DESC LIMIT 1) AS quotation_sent_at,
                    (SELECT approved_at FROM quotations WHERE quotations.order_id = orders.id ORDER BY id DESC LIMIT 1) AS quotation_approved_at,
                    (SELECT method FROM payments WHERE payments.order_id = orders.id ORDER BY id DESC LIMIT 1) AS proof_method,
                    (SELECT reference_number FROM payments WHERE payments.order_id = orders.id ORDER BY id DESC LIMIT 1) AS proof_reference,
                    (SELECT created_at FROM payments WHERE payments.order_id = orders.id ORDER BY id DESC LIMIT 1) AS proof_uploaded_at
             FROM orders
             JOIN users ON users.id = orders.client_id
             JOIN services ON services.id = orders.service_id
             ORDER BY orders.created_at DESC'
        );
    } else {
        $stmt = $pdo->prepare(
            'SELECT orders.*, services.name AS service_name,
                    (SELECT amount FROM quotations WHERE quotations.order_id = orders.id ORDER BY id DESC LIMIT 1) AS quotation_amount,
                    (SELECT notes FROM quotations WHERE quotations.order_id = orders.id ORDER BY id DESC LIMIT 1) AS quotation_notes,
                    (SELECT created_at FROM quotations WHERE quotations.order_id = orders.id ORDER BY id DESC LIMIT 1) AS quotation_sent_at,
                    (SELECT approved_at FROM quotations WHERE quotations.order_id = orders.id ORDER BY id DESC LIMIT 1) AS quotation_approved_at,
                    (SELECT method FROM payments WHERE payments.order_id = orders.id ORDER BY id DESC LIMIT 1) AS proof_method,
                    (SELECT reference_number FROM payments WHERE payments.order_id = orders.id ORDER BY id DESC LIMIT 1) AS proof_reference,
                    (SELECT created_at FROM payments WHERE payments.order_id = orders.id ORDER BY id DESC LIMIT 1) AS proof_uploaded_at
             FROM orders
             JOIN services ON services.id = orders.service_id
             WHERE orders.client_id = ?
             ORDER BY orders.created_at DESC'
        );
        $stmt->execute([$userId]);
    }

    respond(['orders' => $stmt->fetchAll()]);
}

$data = input();
$clientId = (int)$user['id'];

if ($user['role'] !== 'client') {
    respond(['error' => 'Only clients can create orders.'], 403);
}
$serviceId = (int)($data['service_id'] ?? 0);
$deadline = $data['deadline'] ?? null;
$rushLevel = $data['rush_level'] ?? 'Normal';
$paymentMethod = $data['payment_method'] ?? 'Undecided';
$specialInstructions = $data['special_instructions'] ?? '';
$options = $data['options'] ?? [];
if (!is_array($options)) {
    respond(['error' => 'Order options must be valid.'], 422);
}
$paymentStatus = $paymentMethod === 'Pay In Store' ? 'Pay In Store' : 'Unpaid';

if (!in_array($paymentMethod, ['Pay Online', 'Pay In Store', 'Undecided'], true)) {
    respond(['error' => 'Invalid payment method.'], 422);
}

if ($deadline !== null && $deadline !== '' && strtotime((string)$deadline) === false) {
    respond(['error' => 'Invalid pickup date.'], 422);
}

if (strlen((string)$specialInstructions) > 2000) {
    respond(['error' => 'Special instructions are too long.'], 422);
}

if ($clientId <= 0 || $serviceId <= 0) {
    respond(['error' => 'Client and service are required.'], 422);
}

$pdo->beginTransaction();

try {
    $orderCode = create_order_code($pdo);
    $stmt = $pdo->prepare(
        'INSERT INTO orders
         (order_code, client_id, service_id, status, payment_status, payment_method, deadline, rush_level, special_instructions)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        $orderCode,
        $clientId,
        $serviceId,
        'Pending Review',
        $paymentStatus,
        $paymentMethod,
        $deadline,
        $rushLevel,
        $specialInstructions,
    ]);

    $orderId = (int)$pdo->lastInsertId();
    $itemStmt = $pdo->prepare(
        'INSERT INTO order_items (order_id, option_key, option_label, option_value) VALUES (?, ?, ?, ?)'
    );

    foreach ($options as $key => $value) {
        $itemStmt->execute([$orderId, $key, ucwords(str_replace('_', ' ', $key)), (string)$value]);
    }

    add_status_history($pdo, $orderId, 'Pending Review', 'Order submitted by client.', $clientId);
    $pdo->commit();

    respond(['id' => $orderId, 'order_code' => $orderCode], 201);
} catch (Throwable $error) {
    $pdo->rollBack();
    respond(['error' => 'Unable to create order.'], 500);
}