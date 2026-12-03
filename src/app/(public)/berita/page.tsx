import React from "react";
import Link from "next/link";
import { Newspaper, Search } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { createClient } from "@/lib/supabase/server";
import { ArticleCard } from "@/components/ArticleCard";
import type { Article } from "@/types/database";

export const metadata = {
  title: "Warta & Pengumuman",
  description: "Kabar berita, prestasi, dan pengumuman resmi SMA Negeri 1 Halmahera Timur.",
};

export const dynamic = "force-dynamic";

interface BeritaPageProps {
  searchParams: Promise<{
    kategori?: string;
    q?: string;
    page?: string;
  }>;
}

export default async function BeritaPage({ searchParams }: BeritaPageProps) {
  const resolvedSearchParams = await searchParams;
  const kategori = resolvedSearchParams.kategori || "semua";
  const searchQuery = resolvedSearchParams.q || "";
  const currentPage = parseInt(resolvedSearchParams.page || "1", 10);
  const pageSize = 9;

  const supabase = await createClient();

  let query = supabase
    .from("articles")
    .select("*", { count: "exact" })
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (kategori === "berita" || kategori === "pengumuman") {
    query = query.eq("tipe", kategori);
  }

  if (searchQuery) {
    query = query.ilike("judul", `%${searchQuery}%`);
  }

  const from = (currentPage - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data: articlesData, count } = await query.range(from, to);

  const articles = (articlesData as Article[]) || [];
  const totalCount = count || 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  const tabs = [
    { label: "Semua Publikasi", value: "semua" },
    { label: "Warta Sekolah", value: "berita" },
    { label: "Pengumuman Resmi", value: "pengumuman" },
  ];

  return (
    <div>
      <div className="space-y-8">
        
        <PageHeader
          crumb="Berita & Pengumuman"
          title="Kabar, Warta & Pengumuman"
          description="Pusat informasi kegiatan, pengumuman akademik, dan prestasi warga SMA Negeri 1 Halmahera Timur."
          icon={Newspaper}
        />

        {/* Filter Tabs & Search Bar (Coda Style Pill Controls) */}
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
          <form method="GET" action="/berita" className="relative w-full sm:w-80">
            {kategori !== "semua" && (
              <input type="hidden" name="kategori" value={kategori} />
            )}
            <input
              type="text"
              name="q"
              defaultValue={searchQuery}
              placeholder="Cari judul warta..."
              aria-label="Cari judul warta"
              className="w-full h-12 pl-11 pr-4 bg-white text-sm text-slate-900 border border-slate-200 rounded-full"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-4 top-4" />
          </form>
        </div>

        {/* Articles Grid (1 col mobile, 3 cols desktop) */}
        {articles.length === 0 ? (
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

      </div>
    </div>
  );
}