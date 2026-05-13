<?php

require_once __DIR__ . '/../config/bootstrap.php';

require_role('admin');

$users = db()->query(
    'SELECT id, full_name, email, contact_number, role, created_at
     FROM users
     ORDER BY role, full_name'
)->fetchAll();

respond(['users' => $users]);
