import React, { Suspense } from "react";
import { Newspaper } from "lucide-react";
import { LoadingBlocks } from "@/components/LoadState";
import { PageHeader } from "@/components/PageHeader";
import { BeritaContent } from "./BeritaContent";

export const metadata = {
  title: "Warta & Pengumuman",
  description: "Kabar berita, prestasi, dan pengumuman resmi SMA Negeri 1 Halmahera Timur.",
};

export default function BeritaPage() {
  return (
      <div className="space-y-8">
        <PageHeader
          crumb="Berita & Pengumuman"
          title="Kabar, Warta & Pengumuman"
          description="Pusat informasi kegiatan, pengumuman akademik, dan prestasi warga SMA Negeri 1 Halmahera Timur."
          icon={Newspaper}
        />
        <Suspense fallback={<LoadingBlocks className="h-96" />}>
          <BeritaContent />
        </Suspense>
      </div>
  );
}
