<?php
/**
 * Menyajikan halaman artikel /berita/<slug>/ (dipanggil oleh .htaccess).
 *
 * Website diekspor statis, sedangkan artikel baru bisa terbit kapan saja.
 * Berkas ini mengirim halaman artikel statis (berita/_/index.html) dengan judul
 * dan deskripsi artikel, supaya Google dan pratinjau WhatsApp/Facebook benar.
 * Isi artikelnya sendiri dimuat browser dari data.php.
 */

declare(strict_types=1);

require __DIR__ . '/config.php';

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
header('X-Content-Type-Options: nosniff');

$shell = @file_get_contents(__DIR__ . '/../berita/_/index.html');
if ($shell === false) {
    http_response_code(500);
    echo 'Halaman artikel belum diunggah.';
    exit;
}

$slug = is_string($_GET['slug'] ?? null) ? $_GET['slug'] : '';
$article = false;
try {
    $stmt = db()->prepare('SELECT judul, ringkasan, thumbnail_url, created_at FROM articles WHERE slug = ? AND is_published = 1');
    $stmt->execute([$slug]);
    $article = $stmt->fetch();
    if (!$article) {
        http_response_code(404);
    }
} catch (PDOException $e) {
    // Halaman tetap dikirim; browser akan menampilkan pesan gangguan.
    error_log('API SMANSA: ' . $e->getMessage());
}

if ($article) {
    $e = fn ($text): string => htmlspecialchars((string) $text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $title = $e($article['judul'] . ' | SMAN 1 Halmahera Timur');
    $description = $e($article['ringkasan'] ?: 'Warta resmi SMA Negeri 1 Halmahera Timur');
    $url = $e(SITE_URL . '/berita/' . $slug . '/');

    $meta = "<link rel=\"canonical\" href=\"$url\"/>"
        . '<meta property="og:type" content="article"/>'
        . '<meta property="og:site_name" content="SMA Negeri 1 Halmahera Timur"/>'
        . "<meta property=\"og:title\" content=\"{$e($article['judul'])}\"/>"
        . "<meta property=\"og:description\" content=\"$description\"/>"
        . "<meta property=\"og:url\" content=\"$url\"/>";
    if ($article['thumbnail_url']) {
        $meta .= "<meta property=\"og:image\" content=\"{$e($article['thumbnail_url'])}\"/>";
    }

    $shell = preg_replace_callback('#<title>.*?</title>#s', fn () => "<title>$title</title>", $shell, 1);
    $shell = preg_replace_callback('#<meta name="description" content="[^"]*"/?>#', fn () => "<meta name=\"description\" content=\"$description\"/>", $shell, 1);
    $shell = preg_replace_callback('#</head>#', fn () => $meta . '</head>', $shell, 1);
}

echo $shell;
