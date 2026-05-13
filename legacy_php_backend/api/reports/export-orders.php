<?php

require_once __DIR__ . '/../config/bootstrap.php';

require_role('admin');

$pdo = db();
$stmt = $pdo->query(
    'SELECT orders.order_code, users.full_name AS client_name, services.name AS service_name,
            orders.status, orders.payment_status, orders.payment_method, orders.rush_level,
            orders.deadline, orders.created_at, orders.updated_at
     FROM orders
     JOIN users ON users.id = orders.client_id
     JOIN services ON services.id = orders.service_id
     ORDER BY orders.created_at DESC'
);

header_remove('Content-Type');
header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="campanas-orders-export.csv"');

$output = fopen('php://output', 'w');
fputcsv($output, ['Order Code', 'Client', 'Service', 'Order Status', 'Payment Status', 'Payment Method', 'Rush Level', 'Deadline', 'Created', 'Updated']);
foreach ($stmt->fetchAll() as $row) {
    fputcsv($output, $row);
}
fclose($output);
exit;
