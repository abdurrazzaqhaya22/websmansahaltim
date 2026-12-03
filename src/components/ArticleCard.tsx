import React from "react";
import { ArrowUpRight } from "lucide-react";
import { SafeImage } from "@/components/SafeImage";
import { Tilt } from "@/components/Tilt";
import { articleUrl } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Article } from "@/types/database";

interface ArticleCardProps {
  article: Article;
}

export function ArticleCard({ article }: ArticleCardProps) {
  const isPengumuman = article.tipe === "pengumuman";
  const thumbnail =
    article.thumbnail_url ||
    "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop";

  return (
    <Tilt className="h-full">
      <article className="card-soft group relative flex h-full flex-col p-3">
        <div className="relative h-52 overflow-hidden rounded-[1.25rem] bg-slate-100">
          <SafeImage
            src={thumbnail}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span
            className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
              isPengumuman ? "bg-[#ffc83d] text-slate-900" : "bg-white text-[#005bd3]"
            }`}
          >
            {article.tipe}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-4">
          <p className="text-xs text-slate-500">{formatDate(article.created_at)}</p>
          <h3 className="mt-2 line-clamp-3 text-lg font-semibold leading-snug group-hover:text-[#005bd3]">
            <a href={articleUrl(article.slug)} className="after:absolute after:inset-0 after:rounded-[1.75rem]">
              {article.judul}
            </a>
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {article.ringkasan ||
              article.konten.replace(/<[^>]*>?/gm, "").slice(0, 120) + "..."}
          </p>
          <span className="mt-auto flex items-center gap-1.5 pt-4 text-sm font-medium text-[#005bd3]" aria-hidden="true">
            Baca selengkapnya <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </article>
    </Tilt>
  );
}
