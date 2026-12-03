/**
 * Dijalankan otomatis setelah `npm run build`.
 *
 * Saat build di Windows, Next.js menyimpan berkas prefetch dalam subfolder
 * (__next.x/profil/__PAGE__.txt), padahal browser memintanya dengan nama datar
 * (__next.x.profil.__PAGE__.txt). Di Linux folder ini tidak ada, jadi skrip ini
 * tidak mengubah apa pun.
 */
import { readdir, rename, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
let moved = 0;

async function flatten(dir, target, prefix) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const source = path.join(dir, entry.name);
    const name = `${prefix}.${entry.name}`;
    if (entry.isDirectory()) {
      await flatten(source, target, name);
    } else {
      await rename(source, path.join(target, name));
      moved++;
    }
  }
}

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === "_next") continue;
    const full = path.join(dir, entry.name);
    if (entry.name.startsWith("__next.")) {
      await flatten(full, dir, entry.name);
      await rm(full, { recursive: true });
    } else {
      await walk(full);
    }
  }
}

await walk(out);
console.log(`fix-export: ${moved} berkas prefetch dirapikan`);
