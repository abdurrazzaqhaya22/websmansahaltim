<?php
/**
 * Autentikasi admin.
 *
 * GET    auth.php                    cek sesi       -> { user } atau 401
 * POST   auth.php                    masuk          { email, password }
 * POST   auth.php?action=logout      keluar
 * POST   auth.php?action=password    ganti password { current_password, new_password }
 */

declare(strict_types=1);

require __DIR__ . '/config.php';

start_api('GET, POST');

$method = request_method();
$action = $_GET['action'] ?? '';

if ($method === 'GET') {
    $admin = current_admin();
    if ($admin === null) {
        json_error('Belum masuk.', 401);
    }
    json_response(['user' => ['email' => $admin['email'], 'nama' => $admin['nama']]]);
}

if ($method !== 'POST') {
    json_error('Metode tidak didukung.', 405);
}

if ($action === 'logout') {
    $token = request_token();
    if ($token !== null) {
        db()->prepare('DELETE FROM admin_sessions WHERE token_hash = ?')->execute([hash('sha256', $token)]);
    }
    set_session_cookie('', time() - 3600);
    json_response(['ok' => true]);
}

if ($action === 'password') {
    $admin = require_admin();
    $body = json_body();
    $current = $body['current_password'] ?? '';
    $new = $body['new_password'] ?? '';
    if (!is_string($current) || !is_string($new) || strlen($new) < 10 || strlen($new) > 72) {
        json_error('Password baru harus 10 sampai 72 karakter.', 422);
    }

    $stmt = db()->prepare('SELECT password_hash FROM admins WHERE id = ?');
    $stmt->execute([$admin['id']]);
    if (!password_verify($current, (string) $stmt->fetchColumn())) {
        json_error('Password lama tidak sesuai.', 422);
    }

    db()->prepare('UPDATE admins SET password_hash = ? WHERE id = ?')
        ->execute([password_hash($new, PASSWORD_DEFAULT), $admin['id']]);
    // Keluarkan semua perangkat lain yang masih masuk dengan password lama.
    db()->prepare('DELETE FROM admin_sessions WHERE admin_id = ? AND token_hash <> ?')
        ->execute([$admin['id'], hash('sha256', (string) request_token())]);
    json_response(['ok' => true]);
}

if ($action !== '') {
    json_error('Aksi tidak dikenal.', 404);
}

// ---------- Masuk ----------
if (($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === '') {
    json_error('Permintaan ditolak.', 403);
}

$body = json_body();
$email = is_string($body['email'] ?? null) ? strtolower(trim($body['email'])) : '';
$password = is_string($body['password'] ?? null) ? $body['password'] : '';
if ($email === '' || $password === '') {
    json_error('Email dan password wajib diisi.', 422);
}

$ip = $_SERVER['REMOTE_ADDR'] ?? '';
$window = (int) LOGIN_WINDOW_MINUTES;
db()->exec("DELETE FROM login_attempts WHERE created_at < UTC_TIMESTAMP() - INTERVAL $window MINUTE");
db()->exec('DELETE FROM admin_sessions WHERE expires_at < UTC_TIMESTAMP()');

$stmt = db()->prepare('SELECT COUNT(*) FROM login_attempts WHERE ip = ?');
$stmt->execute([$ip]);
if ((int) $stmt->fetchColumn() >= MAX_LOGIN_ATTEMPTS) {
    json_error("Terlalu banyak percobaan gagal. Coba lagi dalam $window menit.", 429);
}

$stmt = db()->prepare('SELECT id, email, nama, password_hash FROM admins WHERE email = ? AND is_active = 1');
$stmt->execute([$email]);
$admin = $stmt->fetch();

// Hash pembanding membuat waktu respons sama walau email tidak terdaftar.
$dummy = '$2y$12$C6UzMDM.H6dfI/f/IKcEeO7ZQd5M0n6yP1mJtYxkq0s3n0y5l7N1K';
if (!password_verify($password, $admin['password_hash'] ?? $dummy) || !$admin) {
    db()->prepare('INSERT INTO login_attempts (ip, created_at) VALUES (?, UTC_TIMESTAMP())')->execute([$ip]);
    json_error('Email atau password tidak sesuai.', 401);
}

db()->prepare('DELETE FROM login_attempts WHERE ip = ?')->execute([$ip]);

if (password_needs_rehash($admin['password_hash'], PASSWORD_DEFAULT)) {
    db()->prepare('UPDATE admins SET password_hash = ? WHERE id = ?')
        ->execute([password_hash($password, PASSWORD_DEFAULT), $admin['id']]);
}

// Yang disimpan hanya hash token; token aslinya hanya ada di cookie browser.
$token = bin2hex(random_bytes(32));
$expires = time() + SESSION_HOURS * 3600;
db()->prepare('INSERT INTO admin_sessions (token_hash, admin_id, expires_at, created_at) VALUES (?, ?, ?, UTC_TIMESTAMP())')
    ->execute([hash('sha256', $token), $admin['id'], gmdate('Y-m-d H:i:s', $expires)]);
set_session_cookie($token, $expires);

json_response(['user' => ['email' => $admin['email'], 'nama' => $admin['nama']]]);
