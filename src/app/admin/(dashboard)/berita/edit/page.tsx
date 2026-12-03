"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AdminData } from "@/components/admin/AdminData";
import { ArticleForm } from "@/components/admin/ArticleForm";
import { paths, type ItemResult } from "@/lib/api";
import type { Article } from "@/types/database";

function EditArticle() {
  const id = useSearchParams().get("id") || "";

  return (
    <AdminData<ItemResult<Article>> key={id} path={paths.query("articles", { id: id || "-", all: 1 })}>
      {({ data }) => <ArticleForm initialData={data} />}
    </AdminData>
  );
}

export default function EditBeritaPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-2xl font-bold text-[#122238]">
          Sunting Artikel
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Perbarui teks, foto sampul, atau status publikasi artikel.
        </p>
      </div>

      <Suspense>
        <EditArticle />
      </Suspense>
    </div>
  );
}
