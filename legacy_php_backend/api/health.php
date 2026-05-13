<?php

require_once __DIR__ . '/config/bootstrap.php';

$database = 'unknown';

try {
    db()->query('SELECT 1');
    $database = 'ok';
} catch (Throwable $error) {
    respond([
        'ok' => false,
        'php' => 'ok',
        'database' => 'failed',
        'message' => 'PHP is running, but MySQL/database connection failed. Start MySQL in XAMPP and check api/config/bootstrap.php database settings.'
    ], 500);
}

respond([
    'ok' => true,
    'php' => 'ok',
    'database' => $database,
    'message' => 'Campanas PHP API is reachable.'
]);
