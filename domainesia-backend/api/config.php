<?php
/**
 * Konfigurasi dan fungsi bersama API SMA Negeri 1 Halmahera Timur.
 *
 * Berkas ini tidak menyimpan rahasia dan aman di-commit. Koneksi database ada di
 * config.local.php, yang hanya ada di server (contoh: config.local.example.php).
 */

declare(strict_types=1);


const SITE_URL = 'https://smansa-haltim.sch.id';
const UPLOAD_DIR = __DIR__ . '/../uploads';

/** Asal (origin) yang boleh memanggil API dari browser. */
const ALLOWED_ORIGINS = [
    'https://smansa-haltim.sch.id',
    'https://www.smansa-haltim.sch.id',
];

const SESSION_COOKIE = 'smansa_admin';
const SESSION_HOURS = 12;
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_WINDOW_MINUTES = 15;

error_reporting(E_ALL);
ini_set('display_errors', '0');
ini_set('log_errors', '1');

set_exception_handler(function (Throwable $e): void {
    error_log('API SMANSA: ' . $e->getMessage() . ' di ' . $e->getFile() . ':' . $e->getLine());
    $message = $e instanceof PDOException
        ? 'Gangguan database. Periksa pengaturan di api/config.local.php.'
        : 'Terjadi kesalahan pada server.';
    json_error($message, 500);
});

if (!is_file(__DIR__ . '/config.local.php')) {
    json_error('Berkas api/config.local.php belum dibuat di server.', 500);
}
// Keluaran dibuang supaya salah ketik di berkas itu (misalnya tanpa "<?php")
// tidak menampilkan password ke pengunjung.
ob_start();
require __DIR__ . '/config.local.php';
ob_end_clean();

/** Header JSON + CORS, sekaligus menjawab permintaan preflight. */
function start_api(string $methods): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if (in_array($origin, ALLOWED_ORIGINS, true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Methods: ' . $methods . ', OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, X-HTTP-Method-Override');
        header('Vary: Origin');
    }

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

/**
 * Metode permintaan. Sebagian hosting memblokir PUT/DELETE, jadi POST dengan
 * header X-HTTP-Method-Override juga diterima.
 */
function request_method(): string
{
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    $override = strtoupper($_SERVER['HTTP_X_HTTP_METHOD_OVERRIDE'] ?? '');
    if ($method === 'POST' && in_array($override, ['PUT', 'DELETE'], true)) {
        return $override;
    }
    return $method;
}

function json_response(array $payload, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function json_error(string $message, int $status = 400): void
{
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
    }
    json_response(['error' => $message], $status);
}

function json_body(): array
{
    $raw = file_get_contents('php://input') ?: '';
    if (strlen($raw) > 4 * 1024 * 1024) {
        json_error('Data yang dikirim terlalu besar.', 413);
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        json_error('Format data tidak valid.', 400);
    }
    return $data;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO(
            'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
            DB_USER,
            DB_PASS,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
        // Semua waktu disimpan dalam UTC.
        $pdo->exec("SET time_zone = '+00:00'");
    }
    return $pdo;
}

function uuid4(): string
{
    $b = random_bytes(16);
    $b[6] = chr((ord($b[6]) & 0x0f) | 0x40);
    $b[8] = chr((ord($b[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($b), 4));
}

/** Ubah DATETIME MySQL (UTC) ke format ISO 8601 untuk JavaScript. */
function iso_date(?string $value): ?string
{
    return $value ? str_replace(' ', 'T', $value) . 'Z' : null;
}

// ===================== AUTENTIKASI =====================

function is_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off')
        || strtolower($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
}

/** Cookie HttpOnly tidak bisa dibaca JavaScript, sehingga token tidak bisa dicuri lewat XSS. */
function set_session_cookie(string $token, int $expires): void
{
    setcookie(SESSION_COOKIE, $token, [
        'expires' => $expires,
        'path' => '/',
        'secure' => is_https(),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
}

/** Token dari cookie, atau dari header "Authorization: Bearer ...". */
function request_token(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    $token = preg_match('/^Bearer\s+(\S+)$/i', $header, $m) ? $m[1] : ($_COOKIE[SESSION_COOKIE] ?? '');
    return is_string($token) && preg_match('/^[a-f0-9]{64}$/', $token) ? $token : null;
}

/** Admin yang sedang masuk, atau null. */
function current_admin(): ?array
{
    $token = request_token();
    if ($token === null) {
        return null;
    }
    $stmt = db()->prepare(
        'SELECT a.id, a.email, a.nama FROM admin_sessions s
         JOIN admins a ON a.id = s.admin_id
         WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP() AND a.is_active = 1'
    );
    $stmt->execute([hash('sha256', $token)]);
    return $stmt->fetch() ?: null;
}

/** Wajib masuk sebagai admin. Untuk aksi tulis, header X-Requested-With mencegah CSRF. */
function require_admin(): array
{
    if (request_method() !== 'GET' && ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === '') {
        json_error('Permintaan ditolak.', 403);
    }
    $admin = current_admin();
    if ($admin === null) {
        json_error('Sesi berakhir. Silakan masuk kembali.', 401);
    }
    return $admin;
}
