<?php

require_once __DIR__ . '/../config/bootstrap.php';

$user = require_auth();

respond(['user' => $user]);

