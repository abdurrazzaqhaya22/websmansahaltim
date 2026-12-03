<?php
/**
 * Upload gambar oleh admin.
 *
 * POST upload.php  (multipart/form-data)
 *   file   : berkas gambar JPG, PNG, WebP, GIF, atau AVIF, maksimal 5 MB
 *   folder : articles | gallery | staff | settings | mitra
 * Jawaban: { "url": "https://smansa-haltim.sch.id/uploads/..." }
 *
 * SVG sengaja ditolak karena bisa memuat skrip.
 */

declare(strict_types=1);

require __DIR__ . '/config.php';

start_api('POST');

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const FOLDERS = ['articles', 'gallery', 'staff', 'settings', 'mitra'];
const IMAGE_TYPES = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
    'image/gif' => 'gif',
    'image/avif' => 'avif',
];

if (request_method() !== 'POST') {
    json_error('Metode tidak didukung.', 405);
}
require_admin();

$folder = is_string($_POST['folder'] ?? null) ? $_POST['folder'] : '';
$file = $_FILES['file'] ?? null;

if (!is_array($file) || is_array($file['error'] ?? null)) {
    // PHP mengosongkan $_FILES bila ukuran melebihi post_max_size hosting.
    json_error('Berkas tidak diterima. Pastikan ukurannya di bawah 5 MB.', 400);
}
if (in_array($file['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) {
    json_error('Ukuran berkas melebihi batas hosting.', 413);
}
if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
    json_error('Upload gagal. Silakan coba lagi.', 400);
}
if (!in_array($folder, FOLDERS, true)) {
    json_error('Folder tujuan tidak valid.', 422);
}
if ($file['size'] <= 0 || $file['size'] > MAX_UPLOAD_BYTES) {
    json_error('Ukuran gambar maksimal 5 MB.', 413);
}

// Jenis berkas diperiksa dari isinya, bukan dari nama atau pengakuan browser.
$mime = (string) (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
$isImage = isset(IMAGE_TYPES[$mime])
    // getimagesize belum membaca AVIF di semua versi PHP.
    && ($mime === 'image/avif' || @getimagesize($file['tmp_name']) !== false);
if (!$isImage) {
    json_error('Hanya gambar JPG, PNG, WebP, GIF, atau AVIF yang diterima.', 415);
}

$dir = UPLOAD_DIR . '/' . $folder;
if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
    json_error('Folder uploads tidak bisa dibuat. Periksa izin folder di cPanel.', 500);
}

$name = $folder . '-' . gmdate('Ymd-His') . '-' . bin2hex(random_bytes(6)) . '.' . IMAGE_TYPES[$mime];
if (!move_uploaded_file($file['tmp_name'], $dir . '/' . $name)) {
    json_error('Gambar tidak bisa disimpan. Periksa izin folder uploads di cPanel.', 500);
}
chmod($dir . '/' . $name, 0644);

json_response(['url' => SITE_URL . '/uploads/' . $folder . '/' . $name], 201);
