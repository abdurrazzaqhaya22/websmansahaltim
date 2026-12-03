"use client";

import React from "react";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import { LoadError, LoadingBlocks } from "@/components/LoadState";
import { paths, useApi, type ListResult } from "@/lib/api";
import type { GalleryItem } from "@/types/database";

export function GalleryContent() {
  const { data, loading, error, reload } = useApi<ListResult<GalleryItem>>(paths.query("gallery"));

  if (loading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <LoadingBlocks count={6} />
      </div>
    );
  }
  if (error && !data) return <LoadError message={error.message} onRetry={reload} />;
  return <GalleryLightbox items={data?.data ?? []} />;
}
