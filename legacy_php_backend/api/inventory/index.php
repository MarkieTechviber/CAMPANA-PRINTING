<?php

require_once __DIR__ . '/../config/bootstrap.php';

require_auth();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    respond(['inventory' => db()->query('SELECT * FROM inventory_items ORDER BY name')->fetchAll()]);
}

require_role('admin');

$data = input();
$name = trim((string)($data['name'] ?? ''));
$unit = trim((string)($data['unit'] ?? 'pcs'));
$stock = (float)($data['stock'] ?? 0);
$lowStockAt = (float)($data['low_stock_at'] ?? 0);

if ($name === '') {
    respond(['error' => 'Inventory item name is required.'], 422);
}

$stmt = db()->prepare('INSERT INTO inventory_items (name, unit, stock, low_stock_at) VALUES (?, ?, ?, ?)');
$stmt->execute([$name, $unit, $stock, $lowStockAt]);

respond(['id' => db()->lastInsertId(), 'message' => 'Inventory item added.'], 201);
