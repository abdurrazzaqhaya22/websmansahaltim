"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, ChevronRight, ArrowLeft } from "lucide-react";
import { ArticleCard } from "@/components/ArticleCard";
import { LoadError, LoadingBlocks } from "@/components/LoadState";
import { SafeImage } from "@/components/SafeImage";
import { paths, useApi, type ItemResult, type ListResult } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Article } from "@/types/database";

/**
 * Satu halaman statis untuk semua artikel: slug dibaca dari alamat di browser,
 * karena artikel baru bisa terbit setelah website diekspor.
 */
export function ArticleDetail() {
  const slug = (usePathname() || "").split("/").filter(Boolean)[1] ?? "";
  const ready = slug !== "" && slug !== "_";

  const { data, loading, error, reload } = useApi<ItemResult<Article>>(
    ready ? paths.query("articles", { slug: decodeURIComponent(slug) }) : null
  );
  const article = data?.data ?? null;

  const related = useApi<ListResult<Article>>(
    article ? paths.query("articles", { exclude: article.id, limit: 2 }) : null
  );
  const relatedArticles = related.data?.data ?? [];

  const title = article?.judul;
  useEffect(() => {
    if (title) document.title = `${title} | SMAN 1 Halmahera Timur`;
  }, [title]);

  if (error && !article) {
    if (error.status !== 404) return <LoadError message={error.message} onRetry={reload} />;
    return (
      <div className="card-soft mx-auto max-w-4xl p-10 text-center">
        <h1 className="text-2xl font-bold">Artikel tidak ditemukan</h1>
        <p className="mt-2 text-slate-600">Artikel ini mungkin sudah dihapus atau alamatnya berubah.</p>
        <Link href="/berita" className="btn-3d btn-sm mt-6">Lihat semua berita</Link>
      </div>
    );
  }
  if (loading || !article) {
    return <div className="mx-auto max-w-4xl"><LoadingBlocks className="h-[70vh]" /></div>;
  }

  const isPengumuman = article.tipe === "pengumuman";

  return (
    <article>
      <div className="card-soft mx-auto max-w-4xl space-y-8 p-5 sm:p-10">
        
        {/* Breadcrumb & Navigation */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Link href="/" className="hover:text-slate-900 transition-colors">Beranda</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/berita" className="hover:text-slate-900 transition-colors">Warta & Berita</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-slate-900 font-semibold truncate max-w-xs">
              {article.judul}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <span
              className={`px-3 py-1 text-xs font-semibold capitalize rounded-full ${
                isPengumuman
                  ? "bg-[#ffc83d] text-slate-900"
                  : "bg-slate-100 text-[#005bd3]"
              }`}
            >
              {article.tipe}
            </span>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Calendar className="w-3.5 h-3.5" />
              <span>{formatDate(article.created_at)}</span>
            </div>
            <span className="text-xs text-slate-400">&bull; Humas SMAN 1 Halmahera Timur</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-balance text-slate-900 leading-[1.1]">
            {article.judul}
          </h1>

          {article.ringkasan && (
            <p className="text-lg sm:text-xl text-slate-500 font-normal leading-relaxed pt-1">
              {article.ringkasan}
            </p>
          )}
        </div>

        {/* Featured Image */}
        {article.thumbnail_url && (
          <div className="relative w-full aspect-[16/10] rounded-3xl overflow-hidden border border-slate-200 bg-slate-100">
            <SafeImage
              src={article.thumbnail_url}
              alt={article.judul}
              fill
              sizes="(max-width: 896px) 100vw, 800px"
              priority
              className="object-cover"
            />
          </div>
        )}

        {/* Article Body Content (Medium / Coda Reading Style) */}
        <div
          className="article-body max-w-[70ch] text-base sm:text-lg text-slate-700 leading-relaxed font-normal space-y-5 border-t border-slate-100 pt-8"
          dangerouslySetInnerHTML={{ __html: article.konten }}
        />

        {/* Back Link */}
        <div className="pt-8 border-t border-slate-100">
          <Link
            href="/berita"
            className="btn-3d btn-light btn-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Semua Warta</span>
          </Link>
        </div>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <div className="pt-16 border-t border-slate-100 space-y-6">
            <h3 className="text-2xl font-bold tracking-tight text-slate-900">
              Warta Terkait Lainnya
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {relatedArticles.map((rel) => (
                <ArticleCard key={rel.id} article={rel} />
              ))}
            </div>
          </div>
        )}

      </div>
    </article>
  );
}