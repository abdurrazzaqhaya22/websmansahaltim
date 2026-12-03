import React from "react";
import { Images } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { createClient } from "@/lib/supabase/server";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import type { GalleryItem } from "@/types/database";

export const metadata = {
  title: "Galeri & Dokumentasi Sekolah | SMAN 1 Halmahera Timur",
  description: "Dokumentasi visual kegiatan belajar mengajar dan fasilitas SMA Negeri 1 Halmahera Timur.",
};

export const dynamic = "force-dynamic";

export default async function GaleriPage() {
  const supabase = await createClient();

  const { data: galleryData } = await supabase
    .from("gallery")
    .select("*")
    .order("created_at", { ascending: false });

  const galleryItems = (galleryData as GalleryItem[]) || [];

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
        <GalleryLightbox items={galleryItems} />

      </div>
    </div>
  );
}