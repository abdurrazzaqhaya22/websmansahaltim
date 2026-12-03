/**
 * Menyalin isi Supabase ke bentuk yang siap diunggah ke cPanel:
 *   domainesia-backend/data.sql   impor lewat phpMyAdmin SETELAH database.sql
 *   domainesia-backend/uploads/   seluruh gambar yang dipakai situs
 *
 * Jalankan:  node scripts/export-supabase.mjs
 *
 * Tanpa login hanya data yang terbit yang terbaca. Agar draft dan data nonaktif
 * ikut tersalin, isi akun admin Supabase lewat variabel lingkungan:
 *   SUPABASE_EMAIL dan SUPABASE_PASSWORD
 */
import { mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Alamat dan kunci dibaca dari .env.local.
process.loadEnvFile(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".env.local"));
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/(rest\/v1\/?)?$/, "");
const ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!SUPABASE_URL || !ANON_KEY) throw new Error("Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local.");
const SITE_URL = "https://smansa-haltim.sch.id";

const backend = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "domainesia-backend");

const TABLES = {
  settings: ["id", "nama_sekolah", "alamat", "npsn", "akreditasi", "sejarah_sekolah", "visi", "misi", "tujuan", "sambutan_kepsek", "nama_kepsek", "foto_kepsek_url", "telepon", "email", "maps_embed_url", "updated_at"],
  staff: ["id", "nama", "jabatan", "foto_url", "status_aktif", "urutan", "created_at"],
  articles: ["id", "judul", "slug", "ringkasan", "konten", "thumbnail_url", "tipe", "is_published", "created_at", "updated_at"],
  gallery: ["id", "judul_foto", "image_url", "deskripsi", "album_name", "created_at"],
  special_links: ["id", "nama_link", "url_tujuan", "icon", "is_active", "urutan", "created_at"],
  mitra: ["id", "nama", "logo_url", "created_at"],
};
const NULLABLE = new Set(["ringkasan", "deskripsi", "album_name"]);

async function login() {
  const { SUPABASE_EMAIL: email, SUPABASE_PASSWORD: password } = process.env;
  if (!email || !password) return ANON_KEY;
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: ANON_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error("Login Supabase gagal. Periksa SUPABASE_EMAIL dan SUPABASE_PASSWORD.");
  return (await res.json()).access_token;
}

function sqlValue(column, value) {
  if (value === null || value === undefined) return NULLABLE.has(column) ? "NULL" : "''";
  if (typeof value === "boolean") return value ? "1" : "0";
  if (typeof value === "number") return String(value);
  if (column.endsWith("_at")) return `'${new Date(value).toISOString().replace("T", " ").replace("Z", "")}'`;
  const escaped = String(value)
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "''")
    .replace(/\r/g, "\\r")
    .replace(/\n/g, "\\n");
  return `'${escaped}'`;
}

const images = new Map();
/** Ganti alamat gambar Supabase menjadi alamat folder uploads. */
function localizeImages(value) {
  if (typeof value !== "string") return value;
  return value.replace(
    /https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/school-assets\/([A-Za-z0-9/_.-]+)/g,
    (url, file) => {
      images.set(file, url);
      return `${SITE_URL}/uploads/${file}`;
    }
  );
}

const token = await login();
const sql = [
  "-- Isi situs dari Supabase. Impor setelah database.sql.",
  "-- Baris dengan id yang sama akan ditimpa.",
  "SET NAMES utf8mb4;",
  "",
];

for (const [table, columns] of Object.entries(TABLES)) {
  const order = columns.includes("created_at") ? "created_at" : "id";
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*&order=${order}`, {
    headers: { apikey: ANON_KEY, Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Gagal membaca tabel ${table}: ${res.status}`);
  const rows = await res.json();

  const unknown = Object.keys(rows[0] ?? {}).filter((key) => !columns.includes(key));
  if (unknown.length) throw new Error(`Kolom baru di ${table} belum dikenal: ${unknown.join(", ")}`);

  for (const row of rows) {
    const values = columns.map((c) => sqlValue(c, localizeImages(row[c])));
    sql.push(`REPLACE INTO \`${table}\` (${columns.map((c) => `\`${c}\``).join(", ")}) VALUES (${values.join(", ")});`);
  }
  sql.push("");
  console.log(`${table}: ${rows.length} baris`);
}

await writeFile(path.join(backend, "data.sql"), sql.join("\n"), "utf8");

let failed = 0;
for (const [file, url] of images) {
  const target = path.join(backend, "uploads", ...file.split("/"));
  if (await access(target).then(() => true, () => false)) continue;
  const res = await fetch(url);
  if (!res.ok) {
    failed++;
    console.error(`GAGAL ${res.status}: ${file}`);
    continue;
  }
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(await res.arrayBuffer()));
}
console.log(`gambar: ${images.size - failed} dari ${images.size}`);
if (failed) process.exitCode = 1;
