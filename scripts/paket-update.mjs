/**
 * Membuat domainesia-backend/update-cpanel.zip dari out/ dan api/.
 * Jalankan lewat:  npm run paket
 *
 * Sengaja tidak memuat berkas milik server: config.local.php, isi uploads/, dan
 * .htaccess utama (bisa berisi baris buatan cPanel). Memakai tar karena ZIP dari
 * Windows Explorer/PowerShell bisa salah struktur folder saat di-extract di Linux.
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "out");
const api = path.join(root, "domainesia-backend", "api");
const zip = path.join(root, "domainesia-backend", "update-cpanel.zip");
if (!existsSync(path.join(out, "index.html"))) throw new Error("Folder out/ belum ada. Jalankan npm run paket.");

const API_FILES = ["auth.php", "berita.php", "config.php", "data.php", "upload.php", ".htaccess", ".user.ini"];

const tmp = mkdtempSync(path.join(os.tmpdir(), "paket-"));
try {
  cpSync(out, tmp, { recursive: true, filter: (src) => src !== path.join(out, ".htaccess") });
  for (const file of API_FILES) cpSync(path.join(api, file), path.join(tmp, "api", file));
  rmSync(zip, { force: true });
  const tar = process.platform === "win32" ? path.join(process.env.SystemRoot, "System32", "tar.exe") : "bsdtar";
  execFileSync(tar, ["-a", "-c", "-f", zip, "-C", tmp, ...readdirSync(tmp)], { stdio: "inherit" });
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
// Windows mencatat izin 777/666, yang ditolak sebagian server PHP. Ubah menjadi
// 755/644 di daftar isi ZIP (central directory).
const buf = readFileSync(zip);
const end = buf.lastIndexOf(Buffer.from("PK\x05\x06"));
let pos = buf.readUInt32LE(end + 16);
for (let n = buf.readUInt16LE(end + 10); n > 0; n--) {
  if (buf.toString("latin1", pos, pos + 4) !== "PK\x01\x02") throw new Error("Susunan ZIP tidak dikenal.");
  const nameLength = buf.readUInt16LE(pos + 28);
  const isDir = buf[pos + 46 + nameLength - 1] === 0x2f;
  buf.writeUInt32LE((isDir ? (0o40755 << 16) | 0x10 : 0o100644 << 16) >>> 0, pos + 38);
  buf[pos + 5] = 3; // dibuat di Unix
  pos += 46 + nameLength + buf.readUInt16LE(pos + 30) + buf.readUInt16LE(pos + 32);
}
writeFileSync(zip, buf);

console.log("Siap diunggah: domainesia-backend/update-cpanel.zip");
