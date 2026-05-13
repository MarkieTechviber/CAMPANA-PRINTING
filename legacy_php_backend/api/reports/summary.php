<?php

require_once __DIR__ . '/../config/bootstrap.php';

require_role('admin');

$pdo = db();

$summary = [
    'daily_sales' => $pdo->query(
        "SELECT COALESCE(SUM(quotations.amount), 0)
         FROM orders
         JOIN quotations ON quotations.order_id = orders.id
         WHERE orders.payment_status = 'Paid'
         AND DATE(orders.updated_at) = CURDATE()"
    )->fetchColumn(),
    'completed_orders' => $pdo->query("SELECT COUNT(*) FROM orders WHERE status = 'Completed / Released'")->fetchColumn(),
    'completed_today' => $pdo->query("SELECT COUNT(*) FROM orders WHERE status = 'Completed / Released' AND DATE(updated_at) = CURDATE()")->fetchColumn(),
    'pending_orders' => $pdo->query("SELECT COUNT(*) FROM orders WHERE status NOT IN ('Completed / Released', 'Cancelled')")->fetchColumn(),
    'payments_to_verify' => $pdo->query("SELECT COUNT(*) FROM orders WHERE payment_status = 'Pending Verification'")->fetchColumn(),
    'ready_for_pickup' => $pdo->query("SELECT COUNT(*) FROM orders WHERE status = 'Ready for Pickup'")->fetchColumn(),
    'needs_clarification' => $pdo->query("SELECT COUNT(*) FROM orders WHERE status = 'Needs Customer Action'")->fetchColumn(),
    'rush_orders' => $pdo->query("SELECT COUNT(*) FROM orders WHERE rush_level IN ('Urgent', 'Same Day') AND status NOT IN ('Completed / Released', 'Cancelled')")->fetchColumn(),
    'due_today' => $pdo->query("SELECT COUNT(*) FROM orders WHERE DATE(deadline) = CURDATE() AND status NOT IN ('Completed / Released', 'Cancelled')")->fetchColumn(),
    'low_stock_items' => $pdo->query('SELECT COUNT(*) FROM inventory_items WHERE stock <= low_stock_at')->fetchColumn(),
];

respond(['summary' => $summary]);
