import React from "react";
import { RotateCw } from "lucide-react";

/** Kotak abu-abu bergerak selagi data dimuat. */
export function LoadingBlocks({ className = "h-64", count = 1 }: { className?: string; count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} aria-hidden="true" className={`animate-pulse rounded-[1.75rem] bg-white/70 ${className}`} />
      ))}
      <span className="sr-only" role="status">Memuat data…</span>
    </>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="card-soft rounded-2xl bg-white p-10 text-center text-sm text-slate-600">
      <p>{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-[#0068f0] px-5 font-semibold text-white"
      >
        <RotateCw className="h-4 w-4" aria-hidden="true" /> Coba lagi
      </button>
    </div>
  );
}
