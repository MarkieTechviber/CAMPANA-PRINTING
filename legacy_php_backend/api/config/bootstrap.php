<?php

declare(strict_types=1);

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}


function fail_json(string $message, int $status = 500, array $extra = []): void
{
    if (!headers_sent()) {
        http_response_code($status);
        header('Content-Type: application/json');
    }

    echo json_encode(array_merge(['error' => $message], $extra));
    exit;
}

set_exception_handler(function (Throwable $error): void {
    $message = 'Server error. Check that MySQL is running and api/config/bootstrap.php has the correct database settings.';

    if ($error instanceof PDOException) {
        $message = 'Database connection or query failed. Start MySQL in XAMPP and confirm DB_HOST, DB_NAME, DB_USER, and DB_PASS.';
    }

    fail_json($message, 500);
});

register_shutdown_function(function (): void {
    $error = error_get_last();

    if (!$error) {
        return;
    }

    $fatalTypes = [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR];

    if (in_array((int)$error['type'], $fatalTypes, true)) {
        fail_json('Fatal PHP error. Check the PHP server console for details.', 500);
    }
});

function env_value(string $key, string $default): string
{
    $value = getenv($key);
    return $value === false || $value === '' ? $default : (string)$value;
}

define('DB_HOST', env_value('DB_HOST', '127.0.0.1'));
define('DB_NAME', env_value('DB_NAME', 'campanas_printing_portal'));
define('DB_USER', env_value('DB_USER', 'root'));
define('DB_PASS', env_value('DB_PASS', ''));


function db(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';
    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);

    return $pdo;
}

function input(): array
{
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return $_POST;
    }

    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function respond(array $payload, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

function bearer_token(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';

    if (stripos($header, 'Bearer ') !== 0) {
        return null;
    }

    return trim(substr($header, 7));
}

function create_session(PDO $pdo, int $userId): string
{
    $token = bin2hex(random_bytes(32));
    $hash = hash('sha256', $token);
    $stmt = $pdo->prepare(
        'INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))'
    );
    $stmt->execute([$userId, $hash]);

    return $token;
}

function current_user(): ?array
{
    static $user = null;
    static $resolved = false;

    if ($resolved) {
        return $user;
    }

    $resolved = true;
    $token = bearer_token();

    if (!$token) {
        return null;
    }

    $stmt = db()->prepare(
        'SELECT users.id, users.full_name, users.email, users.contact_number, users.role
         FROM sessions
         JOIN users ON users.id = sessions.user_id
         WHERE sessions.token_hash = ? AND sessions.expires_at > NOW()
         LIMIT 1'
    );
    $stmt->execute([hash('sha256', $token)]);
    $user = $stmt->fetch() ?: null;

    return $user;
}

function require_auth(): array
{
    $user = current_user();

    if (!$user) {
        respond(['error' => 'Authentication required.'], 401);
    }

    return $user;
}

function current_user_id(): int
{
    $user = current_user();
    return $user ? (int)$user['id'] : 0;
}

function current_user_role(): string
{
    $user = current_user();
    return $user ? (string)$user['role'] : 'guest';
}

function require_role(string $role): void
{
    $user = require_auth();

    if ((string)$user['role'] !== $role) {
        respond(['error' => 'Forbidden'], 403);
    }
}

function create_order_code(PDO $pdo): string
{
    $year = date('Y');
    $count = (int)$pdo->query('SELECT COUNT(*) FROM orders')->fetchColumn() + 1;
    return 'CPS-' . $year . '-' . str_pad((string)$count, 4, '0', STR_PAD_LEFT);
}

function add_status_history(PDO $pdo, int $orderId, string $status, string $note, int $actorId): void
{
    $stmt = $pdo->prepare(
        'INSERT INTO status_history (order_id, status, note, actor_id) VALUES (?, ?, ?, ?)'
    );
    $stmt->execute([$orderId, $status, $note, $actorId]);
}

function allowed_status_transitions(): array
{
    return [
        'Pending Review' => ['Needs Customer Action', 'Waiting for Approval', 'Cancelled'],
        'Needs Customer Action' => ['Pending Review', 'Cancelled'],
        'Waiting for Approval' => ['Waiting for Payment', 'Cancelled'],
        'Waiting for Payment' => ['Payment Pending Verification', 'In Production', 'Cancelled'],
        'Payment Pending Verification' => ['In Production', 'Needs Customer Action'],
        'In Production' => ['Quality Check', 'Needs Revision / Rework', 'Cancelled'],
        'Needs Revision / Rework' => ['In Production', 'Cancelled'],
        'Quality Check' => ['Ready for Pickup', 'In Production'],
        'Ready for Pickup' => ['Completed / Released'],
        'Completed / Released' => [],
        'Cancelled' => [],
    ];
}

function assert_status_transition(string $from, string $to): void
{
    $allowed = allowed_status_transitions()[$from] ?? [];

    if (!in_array($to, $allowed, true)) {
        respond(['error' => "Invalid status transition: $from to $to."], 422);
    }
}

function fetch_order(PDO $pdo, int $orderId): ?array
{
    $stmt = $pdo->prepare('SELECT * FROM orders WHERE id = ? LIMIT 1');
    $stmt->execute([$orderId]);
    $order = $stmt->fetch();

    return $order ?: null;
}

function assert_order_access(array $order, array $user): void
{
    if ($user['role'] === 'admin') {
        return;
    }

    if ((int)$order['client_id'] !== (int)$user['id']) {
        respond(['error' => 'Forbidden'], 403);
    }
}