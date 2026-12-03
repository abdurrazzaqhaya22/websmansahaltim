<?php
/**
 * CRUD seluruh tabel konten.
 *
 * GET    data.php?resource=site                    paket untuk layout publik
 * GET    data.php?resource=stats                   jumlah data (admin)
 * GET    data.php?resource=settings                satu baris pengaturan
 * GET    data.php?resource=articles&limit=9&offset=0&tipe=berita&q=...
 * GET    data.php?resource=articles&slug=...       satu artikel
 * GET    data.php?resource=articles&id=...         satu baris
 * GET    data.php?resource=...&all=1               termasuk draft/nonaktif (admin)
 * POST   data.php?resource=...                     tambah (admin)
 * PUT    data.php?resource=...&id=...              ubah (admin)
 * DELETE data.php?resource=...&id=...              hapus (admin)
 *
 * resource: settings, staff, articles, gallery, special_links, mitra
 */

declare(strict_types=1);

require __DIR__ . '/config.php';

start_api('GET, POST, PUT, DELETE');

/**
 * Aturan tiap tabel. Hanya kolom di sini yang bisa ditulis.
 * Kolom: [jenis, panjang maksimum, wajib diisi]
 */
const RESOURCES = [
    'settings' => [
        'columns' => [
            'nama_sekolah' => ['text', 255, true],
            'alamat' => ['text', 1000, false],
            'npsn' => ['text', 50, false],
            'akreditasi' => ['text', 50, false],
            'sejarah_sekolah' => ['text', 60000, false],
            'visi' => ['text', 60000, false],
            'misi' => ['text', 60000, false],
            'tujuan' => ['text', 60000, false],
            'sambutan_kepsek' => ['text', 60000, false],
            'nama_kepsek' => ['text', 255, false],
            'foto_kepsek_url' => ['url', 1000, false],
            'telepon' => ['text', 100, false],
            'email' => ['text', 255, false],
            'maps_embed_url' => ['url', 2000, false],
        ],
        'order' => 'updated_at DESC',
        'public' => '1 = 1',
        'timestamps' => ['updated_at'],
    ],
    'staff' => [
        'columns' => [
            'nama' => ['text', 255, true],
            'jabatan' => ['text', 255, true],
            'foto_url' => ['url', 1000, false],
            'status_aktif' => ['bool', 0, false],
            'urutan' => ['int', 0, false],
        ],
        'order' => 'urutan ASC, created_at ASC',
        'public' => 'status_aktif = 1',
        'timestamps' => ['created_at'],
    ],
    'articles' => [
        'columns' => [
            'judul' => ['text', 255, true],
            'slug' => ['slug', 190, true],
            'ringkasan' => ['text', 2000, false],
            'konten' => ['text', 2000000, true],
            'thumbnail_url' => ['url', 1000, false],
            'tipe' => ['tipe', 0, true],
            'is_published' => ['bool', 0, false],
        ],
        'order' => 'created_at DESC',
        'public' => 'is_published = 1',
        'timestamps' => ['created_at', 'updated_at'],
    ],
    'gallery' => [
        'columns' => [
            'judul_foto' => ['text', 255, true],
            'image_url' => ['url', 1000, true],
            'deskripsi' => ['text', 2000, false],
            'album_name' => ['text', 255, false],
        ],
        'order' => 'created_at DESC',
        'public' => '1 = 1',
        'timestamps' => ['created_at'],
    ],
    'special_links' => [
        'columns' => [
            'nama_link' => ['text', 255, true],
            'url_tujuan' => ['url', 1000, true],
            'icon' => ['text', 100, false],
            'is_active' => ['bool', 0, false],
            'urutan' => ['int', 0, false],
        ],
        'order' => 'urutan ASC, created_at ASC',
        'public' => 'is_active = 1',
        'timestamps' => ['created_at'],
    ],
    'mitra' => [
        'columns' => [
            'nama' => ['text', 255, true],
            'logo_url' => ['url', 1000, true],
        ],
        'order' => 'created_at ASC',
        'public' => '1 = 1',
        'timestamps' => ['created_at'],
    ],
];

// Nilai kosong untuk kolom ini disimpan sebagai NULL, sama seperti sebelumnya.
const NULLABLE = ['ringkasan', 'deskripsi', 'album_name'];

function format_row(array $row): array
{
    foreach ($row as $key => $value) {
        if (in_array($key, ['status_aktif', 'is_published', 'is_active'], true)) {
            $row[$key] = (bool) $value;
        } elseif ($key === 'urutan') {
            $row[$key] = (int) $value;
        } elseif ($key === 'created_at' || $key === 'updated_at') {
            $row[$key] = iso_date($value);
        }
    }
    return $row;
}

/** Validasi data masuk. $partial = true untuk PUT (hanya kolom yang dikirim). */
function clean_input(string $resource, array $body, bool $partial): array
{
    $out = [];
    foreach (RESOURCES[$resource]['columns'] as $column => [$type, $max, $required]) {
        if (!array_key_exists($column, $body)) {
            if (!$partial && $required) {
                json_error("Kolom \"$column\" wajib diisi.", 422);
            }
            continue;
        }
        $value = $body[$column];

        if ($type === 'bool') {
            $out[$column] = filter_var($value, FILTER_VALIDATE_BOOLEAN) ? 1 : 0;
            continue;
        }
        if ($type === 'int') {
            $out[$column] = max(-100000, min(100000, (int) (is_scalar($value) ? $value : 0)));
            continue;
        }

        if ($value !== null && !is_string($value)) {
            json_error("Kolom \"$column\" tidak valid.", 422);
        }
        $value = trim((string) $value);
        if ($value === '') {
            if ($required) {
                json_error("Kolom \"$column\" wajib diisi.", 422);
            }
            $out[$column] = in_array($column, NULLABLE, true) ? null : '';
            continue;
        }
        if ($max > 0 && mb_strlen($value, 'UTF-8') > $max) {
            json_error("Kolom \"$column\" maksimal $max karakter.", 422);
        }
        // Menolak alamat seperti "javascript:..." yang bisa menyisipkan skrip.
        if ($type === 'url' && !preg_match('#^(https?://|/(?!/))#i', $value)) {
            json_error("Alamat pada \"$column\" harus diawali https://", 422);
        }
        if ($type === 'slug' && !preg_match('/^[a-z0-9]+(?:[-_]+[a-z0-9]+)*[-_]*$/', $value)) {
            json_error('Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.', 422);
        }
        if ($type === 'tipe' && !in_array($value, ['berita', 'pengumuman'], true)) {
            json_error('Tipe artikel tidak valid.', 422);
        }
        $out[$column] = $value;
    }
    return $out;
}

function find_row(string $resource, string $id): ?array
{
    $stmt = db()->prepare("SELECT * FROM `$resource` WHERE id = ?");
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    return $row ? format_row($row) : null;
}

/** Jalankan perintah tulis; slug ganda dijawab dengan pesan yang jelas. */
function write_row(string $sql, array $params): void
{
    try {
        db()->prepare($sql)->execute($params);
    } catch (PDOException $e) {
        if ((int) ($e->errorInfo[1] ?? 0) === 1062) {
            json_error('Slug sudah dipakai artikel lain. Ubah slug terlebih dahulu.', 409);
        }
        throw $e;
    }
}

function fetch_rows(string $resource, string $where, array $params, int $limit, int $offset): array
{
    $order = RESOURCES[$resource]['order'];
    $stmt = db()->prepare("SELECT * FROM `$resource` WHERE $where ORDER BY $order LIMIT $limit OFFSET $offset");
    $stmt->execute($params);
    return array_map('format_row', $stmt->fetchAll());
}

$resource = is_string($_GET['resource'] ?? null) ? $_GET['resource'] : '';
$method = request_method();

// ---------- Paket data gabungan ----------
if ($resource === 'site' && $method === 'GET') {
    $settings = fetch_rows('settings', '1 = 1', [], 1, 0);
    $announcement = fetch_rows('articles', "is_published = 1 AND tipe = 'pengumuman'", [], 1, 0);
    json_response(['data' => [
        'settings' => $settings[0] ?? null,
        'special_links' => fetch_rows('special_links', 'is_active = 1', [], 100, 0),
        'mitra' => fetch_rows('mitra', '1 = 1', [], 100, 0),
        'announcement' => $announcement[0] ?? null,
    ]]);
}

if ($resource === 'stats' && $method === 'GET') {
    require_admin();
    $stats = [];
    foreach (['articles', 'staff', 'gallery', 'special_links'] as $table) {
        $stats[$table] = (int) db()->query("SELECT COUNT(*) FROM `$table`")->fetchColumn();
    }
    json_response(['data' => $stats]);
}

if (!isset(RESOURCES[$resource])) {
    json_error('Data tidak dikenal.', 404);
}

$config = RESOURCES[$resource];
$id = is_string($_GET['id'] ?? null) ? $_GET['id'] : '';

// ---------- Baca ----------
if ($method === 'GET') {
    $where = [];
    $params = [];

    if (($_GET['all'] ?? '') === '1') {
        require_admin();
    } else {
        $where[] = $config['public'];
    }

    if ($resource === 'settings') {
        json_response(['data' => fetch_rows('settings', '1 = 1', [], 1, 0)[0] ?? null]);
    }

    $slug = $resource === 'articles' && is_string($_GET['slug'] ?? null) ? $_GET['slug'] : '';
    if ($id !== '' || $slug !== '') {
        $where[] = $id !== '' ? 'id = ?' : 'slug = ?';
        $params[] = $id !== '' ? $id : $slug;
        $rows = fetch_rows($resource, implode(' AND ', $where), $params, 1, 0);
        if (!$rows) {
            json_error('Data tidak ditemukan.', 404);
        }
        json_response(['data' => $rows[0]]);
    }

    if ($resource === 'articles') {
        if (in_array($_GET['tipe'] ?? '', ['berita', 'pengumuman'], true)) {
            $where[] = 'tipe = ?';
            $params[] = $_GET['tipe'];
        }
        $q = is_string($_GET['q'] ?? null) ? trim($_GET['q']) : '';
        if ($q !== '') {
            $where[] = 'judul LIKE ?';
            $params[] = '%' . addcslashes(mb_substr($q, 0, 100, 'UTF-8'), '\\%_') . '%';
        }
        if (is_string($_GET['exclude'] ?? null) && $_GET['exclude'] !== '') {
            $where[] = 'id <> ?';
            $params[] = $_GET['exclude'];
        }
    }

    $sql = $where ? implode(' AND ', $where) : '1 = 1';
    $limit = max(1, min(500, (int) ($_GET['limit'] ?? 500)));
    $offset = max(0, (int) ($_GET['offset'] ?? 0));

    $count = db()->prepare("SELECT COUNT(*) FROM `$resource` WHERE $sql");
    $count->execute($params);
    json_response([
        'data' => fetch_rows($resource, $sql, $params, $limit, $offset),
        'total' => (int) $count->fetchColumn(),
    ]);
}

// ---------- Tulis ----------
if (!in_array($method, ['POST', 'PUT', 'DELETE'], true)) {
    json_error('Metode tidak didukung.', 405);
}
require_admin();

if ($resource === 'settings') {
    // Pengaturan hanya satu baris: diubah bila ada, dibuat bila belum.
    if ($method === 'DELETE') {
        json_error('Pengaturan tidak bisa dihapus.', 405);
    }
    $id = (string) (db()->query('SELECT id FROM settings ORDER BY updated_at DESC LIMIT 1')->fetchColumn() ?: '');
    $method = $id === '' ? 'POST' : 'PUT';
}

if ($method === 'POST') {
    $values = clean_input($resource, json_body(), false);
    $values['id'] = uuid4();
    foreach ($config['timestamps'] as $column) {
        $values[$column] = gmdate('Y-m-d H:i:s');
    }
    $columns = implode(', ', array_map(fn ($c) => "`$c`", array_keys($values)));
    $marks = implode(', ', array_fill(0, count($values), '?'));
    write_row("INSERT INTO `$resource` ($columns) VALUES ($marks)", array_values($values));
    json_response(['data' => find_row($resource, $values['id'])], 201);
}

if ($id === '' || find_row($resource, $id) === null) {
    json_error('Data tidak ditemukan.', 404);
}

if ($method === 'DELETE') {
    db()->prepare("DELETE FROM `$resource` WHERE id = ?")->execute([$id]);
    json_response(['ok' => true]);
}

$values = clean_input($resource, json_body(), true);
if (!$values) {
    json_error('Tidak ada data yang diubah.', 422);
}
if (in_array('updated_at', $config['timestamps'], true)) {
    $values['updated_at'] = gmdate('Y-m-d H:i:s');
}
$set = implode(', ', array_map(fn ($c) => "`$c` = ?", array_keys($values)));
write_row("UPDATE `$resource` SET $set WHERE id = ?", array_merge(array_values($values), [$id]));
json_response(['data' => find_row($resource, $id)]);
