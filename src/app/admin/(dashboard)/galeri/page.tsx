import React from "react";
import { GallerySection } from "@/components/admin/AdminSections";

export const metadata = {
  title: "Kelola Galeri Foto | Admin SMAN 1 Halmahera Timur",
};

export default function AdminGaleriPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#122238]">
          Galeri Dokumentasi & Foto Sekolah
        </h1>
        <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
          Unggah foto kegiatan, prestasi, dan fasilitas sekolah.
        </p>
      </div>

      <GallerySection />
    </div>
  );
}

