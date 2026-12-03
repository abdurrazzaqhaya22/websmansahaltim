import React from "react";
import { Images } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { GalleryContent } from "./GalleryContent";

export const metadata = {
  title: "Galeri & Dokumentasi Sekolah",
  description: "Dokumentasi visual kegiatan belajar mengajar dan fasilitas SMA Negeri 1 Halmahera Timur.",
};

export default function GaleriPage() {
  return (
    <div>
      <div className="space-y-8">
        
        <PageHeader
          crumb="Galeri Foto"
          title="Galeri & Dokumentasi Sekolah"
          description="Koleksi dokumentasi kegiatan belajar mengajar, ekstrakurikuler, seremoni kelulusan, dan fasilitas di SMA Negeri 1 Halmahera Timur."
          icon={Images}
        />

        {/* Gallery Grid */}
        <GalleryContent />

      </div>
    </div>
  );
}