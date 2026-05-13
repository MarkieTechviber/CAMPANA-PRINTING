<?php

require_once __DIR__ . '/../config/bootstrap.php';

$user = require_auth();
$pdo = db();

$services = $pdo->query(
    'SELECT id, slug, name, description, price_range, accepted_files FROM services WHERE is_active = 1 ORDER BY id'
)->fetchAll();

$optionStmt = $pdo->prepare(
    'SELECT option_key, label, field_type, options_json, default_value, is_required
     FROM service_options
     WHERE service_id = ?
     ORDER BY id'
);

foreach ($services as &$service) {
    $service['accepted_files'] = $service['accepted_files']
        ? json_decode($service['accepted_files'], true)
        : [];

    $optionStmt->execute([(int)$service['id']]);
    $options = $optionStmt->fetchAll();

    foreach ($options as &$option) {
        $option['options_json'] = $option['options_json']
            ? json_decode($option['options_json'], true)
            : null;
        $option['is_required'] = (bool)$option['is_required'];
    }

    $service['options'] = $options;
}

respond(['services' => $services]);
