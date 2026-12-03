"use client";

import { useCallback, useEffect, useState } from "react";

/** API PHP berada di domain yang sama dengan website. */
const API = "/api";

export type Resource =
  | "settings"
  | "staff"
  | "articles"
  | "gallery"
  | "special_links"
  | "mitra";

export type UploadFolder = "articles" | "gallery" | "staff" | "settings" | "mitra";

export interface AdminUser {
  email: string;
  nama: string;
}

export interface ListResult<T> {
  data: T[];
  total: number;
}

export interface ItemResult<T> {
  data: T;
}

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API}/${path}`, {
      ...init,
      credentials: "same-origin",
      headers: { "X-Requested-With": "smansa", ...init.headers },
    });
  } catch {
    throw new ApiError("Tidak dapat terhubung ke server. Periksa koneksi internet.", 0);
  }

  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    // Bukan JSON, misalnya halaman galat dari hosting.
  }
  if (!res.ok || body === null) {
    const message = (body as { error?: string } | null)?.error;
    throw new ApiError(message || `Server memberi jawaban yang tidak dikenal (${res.status}).`, res.status);
  }
  return body as T;
}

function query(resource: string, params: Record<string, string | number | undefined> = {}) {
  const search = new URLSearchParams({ resource });
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  return `data.php?${search}`;
}

/** Alamat data untuk dipakai bersama useApi(). */
export const paths = { query, session: "auth.php" };

/**
 * PUT dan DELETE dikirim sebagai POST dengan header penanda, karena sebagian
 * hosting memblokir kedua metode itu.
 */
function write<T>(method: "POST" | "PUT" | "DELETE", path: string, body?: unknown) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (method !== "POST") headers["X-HTTP-Method-Override"] = method;
  return request<T>(path, {
    method: "POST",
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  }).then((result) => {
    cache.clear();
    return result;
  });
}

export const api = {
  create: <T>(resource: Resource, values: object) =>
    write<ItemResult<T>>("POST", query(resource), values),
  update: <T>(resource: Resource, id: string, values: object) =>
    write<ItemResult<T>>("PUT", query(resource, { id }), values),
  remove: (resource: Resource, id: string) =>
    write<{ ok: true }>("DELETE", query(resource, { id })),
  saveSettings: (values: object) => write<ItemResult<unknown>>("PUT", query("settings"), values),

  login: (email: string, password: string) =>
    write<{ user: AdminUser }>("POST", "auth.php", { email, password }),
  logout: () => write<{ ok: true }>("POST", "auth.php?action=logout"),
  changePassword: (current_password: string, new_password: string) =>
    write<{ ok: true }>("POST", "auth.php?action=password", { current_password, new_password }),

  async upload(file: File, folder: UploadFolder): Promise<string> {
    const form = new FormData();
    form.append("file", await shrinkImage(file));
    form.append("folder", folder);
    const { url } = await request<{ url: string }>("upload.php", { method: "POST", body: form });
    return url;
  },
};

const MAX_SIDE = 1920;
const MAX_BYTES = 900 * 1024;

/** Foto dari kamera ponsel diperkecil dulu agar cepat diunggah dan dibuka. */
async function shrinkImage(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size <= MAX_BYTES) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    // PNG tetap PNG supaya latar transparan logo tidak hilang.
    const type = file.type === "image/png" ? "image/png" : "image/jpeg";
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));
    return blob && blob.size < file.size ? new File([blob], file.name, { type }) : file;
  } catch {
    return file;
  }
}

// ---------- Membaca data dari komponen ----------

const CACHE_MS = 60_000;
const cache = new Map<string, { time: number; value: unknown }>();
// Beberapa komponen bisa meminta data yang sama sekaligus: cukup satu permintaan.
const pending = new Map<string, Promise<unknown>>();

function sharedRequest<T>(path: string): Promise<T> {
  let task = pending.get(path) as Promise<T> | undefined;
  if (!task) {
    task = request<T>(path).finally(() => pending.delete(path));
    pending.set(path, task);
  }
  return task;
}

function fresh<T>(path: string | null): T | null {
  const hit = path ? cache.get(path) : undefined;
  return hit && Date.now() - hit.time < CACHE_MS ? (hit.value as T) : null;
}

interface ApiState<T> {
  data: T | null;
  error: ApiError | null;
  loading: boolean;
  reload: () => void;
}

/**
 * Ambil data dari API. `path` null berarti belum siap memuat.
 * Data publik disimpan sebentar supaya pindah halaman terasa langsung.
 */
export function useApi<T>(path: string | null, { cached = true } = {}): ApiState<T> {
  const [state, setState] = useState<{ path: string | null; data: T | null; error: ApiError | null }>(() => ({
    path: cached && fresh<T>(path) ? path : null,
    data: cached ? fresh<T>(path) : null,
    error: null,
  }));
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return;
    let active = true;
    const hit = cached && version === 0 ? fresh<T>(path) : null;
    const task = hit ? Promise.resolve(hit) : cached ? sharedRequest<T>(path) : request<T>(path);
    task.then(
      (data) => {
        if (cached) cache.set(path, { time: hit ? (cache.get(path)?.time ?? 0) : Date.now(), value: data });
        if (active) setState({ path, data, error: null });
      },
      (error: ApiError) => {
        if (active) setState((s) => ({ path, data: s.path === path ? s.data : null, error }));
      }
    );
    return () => {
      active = false;
    };
  }, [path, cached, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const current = state.path === path && path !== null;
  return {
    data: current ? state.data : null,
    error: current ? state.error : null,
    loading: !current,
    reload,
  };
}

/** Alamat artikel. Dibuka dengan <a> biasa karena disajikan oleh api/berita.php. */
export function articleUrl(slug: string) {
  return `/berita/${encodeURIComponent(slug)}/`;
}
