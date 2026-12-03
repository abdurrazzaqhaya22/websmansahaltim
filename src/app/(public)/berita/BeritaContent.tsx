"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { ArticleCard } from "@/components/ArticleCard";
import { LoadError, LoadingBlocks } from "@/components/LoadState";
import { paths, useApi, type ListResult } from "@/lib/api";
import type { Article } from "@/types/database";

const PAGE_SIZE = 9;

export function BeritaContent() {
  const searchParams = useSearchParams();
  const kategori = searchParams.get("kategori") || "semua";
  const searchQuery = searchParams.get("q") || "";
  const currentPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

  const { data, loading, error, reload } = useApi<ListResult<Article>>(
    paths.query("articles", {
      tipe: kategori === "semua" ? undefined : kategori,
      q: searchQuery,
      limit: PAGE_SIZE,
      offset: (currentPage - 1) * PAGE_SIZE,
    })
  );
  const articles = data?.data ?? [];
  const totalPages = Math.ceil((data?.total ?? 0) / PAGE_SIZE);

  const tabs = [
    { label: "Semua Publikasi", value: "semua" },
    { label: "Warta Sekolah", value: "berita" },
    { label: "Pengumuman Resmi", value: "pengumuman" },
  ];

  return (
    <>
      {/* Filter dan pencarian */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        {/* Pill Tabs */}
        <div className="flex items-center gap-1 p-1.5 bg-white/85 rounded-full max-w-full overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = kategori === tab.value;
            const queryParams = new URLSearchParams();
            if (tab.value !== "semua") queryParams.set("kategori", tab.value);
            if (searchQuery) queryParams.set("q", searchQuery);

            return (
              <Link
                key={tab.value}
                href={`/berita${queryParams.toString() ? `?${queryParams.toString()}` : ""}`}
                className={`shrink-0 px-4 py-2.5 text-sm font-medium rounded-full transition-colors ${
                  isActive
                    ? "bg-[#0068f0] text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>

        {/* Search Input (Pill Shaped) */}
        <form method="GET" action="/berita/" className="relative w-full sm:w-80">
          {kategori !== "semua" && (
            <input type="hidden" name="kategori" value={kategori} />
          )}
          <input
            type="text"
            name="q"
            key={searchQuery}
            defaultValue={searchQuery}
            placeholder="Cari judul warta..."
            aria-label="Cari judul warta"
            className="w-full h-12 pl-11 pr-4 bg-white text-sm text-slate-900 border border-slate-200 rounded-full"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-4 top-4" />
        </form>
      </div>

      {/* Articles Grid (1 col mobile, 3 cols desktop) */}
      {error && !data ? (
        <LoadError message={error.message} onRetry={reload} />
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <LoadingBlocks count={3} className="h-96" />
        </div>
      ) : articles.length === 0 ? (
        <div className="py-24 text-center text-sm text-slate-400 italic card-soft">
          Tidak ditemukan warta atau pengumuman yang sesuai dengan kriteria pencarian.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}

      {/* Pagination (Clean Coda Pill Buttons) */}
      {totalPages > 1 && (
        <div className="pt-10 border-t border-slate-100 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
            const isCurrent = p === currentPage;
            const queryParams = new URLSearchParams();
            if (kategori !== "semua") queryParams.set("kategori", kategori);
            if (searchQuery) queryParams.set("q", searchQuery);
            queryParams.set("page", p.toString());

            return (
              <Link
                key={p}
                href={`/berita?${queryParams.toString()}`}
                className={`w-11 h-11 flex items-center justify-center rounded-full text-xs font-semibold transition-all ${
                  isCurrent
                    ? "bg-[#0068f0] text-white font-bold"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                {p}
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
