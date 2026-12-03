"use client";

import React from "react";
import { AnimatedHomePage } from "@/components/AnimatedHomePage";
import { LoadError } from "@/components/LoadState";
import { paths, useApi, type ListResult } from "@/lib/api";
import { useSiteData } from "@/lib/site-data";
import type { Article, GalleryItem } from "@/types/database";

export default function HomePage() {
  const site = useSiteData();
  const articles = useApi<ListResult<Article>>(paths.query("articles", { limit: 6 }));
  const announcements = useApi<ListResult<Article>>(paths.query("articles", { tipe: "pengumuman", limit: 2 }));
  const gallery = useApi<ListResult<GalleryItem>>(paths.query("gallery", { limit: 5 }));

  const requests = [site, articles, announcements, gallery];
  const error = requests.find((r) => r.error && !r.data)?.error;

  return (
    <>
      {error && (
        <div className="mb-6">
          <LoadError message={error.message} onRetry={() => requests.forEach((r) => r.reload())} />
        </div>
      )}
      <AnimatedHomePage
        settings={site.data?.settings ?? null}
        articles={articles.data?.data ?? []}
        announcements={announcements.data?.data ?? []}
        gallery={gallery.data?.data ?? []}
        loading={!error && requests.some((r) => r.loading)}
      />
    </>
  );
}
