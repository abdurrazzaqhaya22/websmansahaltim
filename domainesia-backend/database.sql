-- =====================================================================
-- Skema MySQL/MariaDB website SMA Negeri 1 Halmahera Timur
-- Impor di phpMyAdmin setelah memilih database smansaha_db.
-- Aman diimpor ulang: tabel dan data yang sudah ada tidak dihapus.
-- Semua waktu disimpan dalam UTC.
-- =====================================================================

SET NAMES utf8mb4;

-- ---------------------------------------------------------------------
-- 1. Akun admin dan sesi masuk
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admins` (
  `id` CHAR(36) NOT NULL,
  `email` VARCHAR(190) NOT NULL,
  `nama` VARCHAR(255) NOT NULL DEFAULT '',
  `password_hash` VARCHAR(255) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_admins_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `admin_sessions` (
  `token_hash` CHAR(64) NOT NULL,
  `admin_id` CHAR(36) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `created_at` DATETIME NOT NULL,
  PRIMARY KEY (`token_hash`),
  KEY `idx_sessions_admin` (`admin_id`),
  KEY `idx_sessions_expires` (`expires_at`),
  CONSTRAINT `fk_sessions_admin` FOREIGN KEY (`admin_id`) REFERENCES `admins` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Pembatas percobaan login yang gagal
CREATE TABLE IF NOT EXISTS `login_attempts` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ip` VARCHAR(45) NOT NULL,
  `created_at` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_attempts_ip` (`ip`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 2. Profil dan pengaturan sekolah (hanya satu baris)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `settings` (
  `id` CHAR(36) NOT NULL,
  `nama_sekolah` VARCHAR(255) NOT NULL DEFAULT 'SMA Negeri 1 Halmahera Timur',
  `alamat` TEXT NULL,
  `npsn` VARCHAR(50) NOT NULL DEFAULT '',
  `akreditasi` VARCHAR(50) NOT NULL DEFAULT '',
  `sejarah_sekolah` MEDIUMTEXT NULL,
  `visi` MEDIUMTEXT NULL,
  `misi` MEDIUMTEXT NULL,
  `tujuan` MEDIUMTEXT NULL,
  `sambutan_kepsek` MEDIUMTEXT NULL,
  `nama_kepsek` VARCHAR(255) NOT NULL DEFAULT '',
  `foto_kepsek_url` VARCHAR(1000) NOT NULL DEFAULT '',
  `telepon` VARCHAR(100) NOT NULL DEFAULT '',
  `email` VARCHAR(255) NOT NULL DEFAULT '',
  `maps_embed_url` TEXT NULL,
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 3. Guru dan staf
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `staff` (
  `id` CHAR(36) NOT NULL,
  `nama` VARCHAR(255) NOT NULL,
  `jabatan` VARCHAR(255) NOT NULL,
  `foto_url` VARCHAR(1000) NOT NULL DEFAULT '',
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  `urutan` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `idx_staff_urutan` (`status_aktif`, `urutan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 4. Berita dan pengumuman
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `articles` (
  `id` CHAR(36) NOT NULL,
  `judul` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(190) NOT NULL,
  `ringkasan` TEXT NULL,
  `konten` MEDIUMTEXT NOT NULL,
  `thumbnail_url` VARCHAR(1000) NOT NULL DEFAULT '',
  `tipe` ENUM('berita','pengumuman') NOT NULL DEFAULT 'berita',
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_articles_slug` (`slug`),
  KEY `idx_articles_list` (`is_published`, `tipe`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 5. Galeri foto dan album
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `gallery` (
  `id` CHAR(36) NOT NULL,
  `judul_foto` VARCHAR(255) NOT NULL,
  `image_url` VARCHAR(1000) NOT NULL,
  `deskripsi` TEXT NULL,
  `album_name` VARCHAR(255) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `idx_gallery_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 6. Pintasan / tautan khusus di menu
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `special_links` (
  `id` CHAR(36) NOT NULL,
  `nama_link` VARCHAR(255) NOT NULL,
  `url_tujuan` VARCHAR(1000) NOT NULL,
  `icon` VARCHAR(100) NOT NULL DEFAULT 'ExternalLink',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `urutan` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `idx_links_urutan` (`is_active`, `urutan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 7. Logo mitra di footer
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `mitra` (
  `id` CHAR(36) NOT NULL,
  `nama` VARCHAR(255) NOT NULL,
  `logo_url` VARCHAR(1000) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 8. Akun admin awal ada di admin-awal.sql (tidak masuk Git karena berisi
-- hash password). Cara membuatnya: lihat README.md.
-- ---------------------------------------------------------------------
