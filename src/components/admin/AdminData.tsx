"use client";

import React from "react";
import { LoadError } from "@/components/LoadState";
import { useApi } from "@/lib/api";

interface AdminDataProps<T> {
  path: string;
  children: (data: T, reload: () => void) => React.ReactNode;
}

/** Memuat data admin (tanpa cache) lalu menampilkan isinya. */
export function AdminData<T>({ path, children }: AdminDataProps<T>) {
  const { data, error, reload } = useApi<T>(path, { cached: false });

  if (data) return <>{children(data, reload)}</>;
  if (error) return <LoadError message={error.message} onRetry={reload} />;
  return <p className="p-10 text-center text-xs text-gray-500" role="status">Memuat data…</p>;
}
