"use client";

import React, { useState, useMemo, useEffect } from "react";
import { SafeImage } from "@/components/SafeImage";
import { X, ZoomIn, Images } from "lucide-react";
import type { GalleryItem } from "@/types/database";

interface GalleryLightboxProps {
  items: GalleryItem[];
  /** Foto pertama ditampilkan besar (untuk beranda). */
  featured?: boolean;
}

export function GalleryLightbox({ items, featured = false }: GalleryLightboxProps) {
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [selectedAlbum, setSelectedAlbum] = useState<string>("Semua");

  // Extract unique album names
  const albums = useMemo(() => {
    const list = items
      .map((i) => i.album_name?.trim() || "Umum")
      .filter(Boolean);
    const unique = Array.from(new Set(list));
    return ["Semua", ...unique];
  }, [items]);

  // Filter items by active album
  const filteredItems = useMemo(() => {
    if (selectedAlbum === "Semua") return items;
    return items.filter(
      (item) => (item.album_name?.trim() || "Umum") === selectedAlbum
    );
  }, [items, selectedAlbum]);

  const isFeatured = featured && filteredItems.length === 5;

  useEffect(() => {
    if (!selectedItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedItem(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selectedItem]);

  if (!items || items.length === 0) {
    return (
      <div className="py-20 text-center text-sm text-slate-400 italic card-soft">
        Belum ada dokumentasi galeri yang diunggah.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Album Filter Tabs (Pill Buttons Coda Style) */}
      {albums.length > 2 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <div className="flex items-center gap-2 p-1.5 rounded-full bg-white/85">
            {albums.map((album) => {
              const isActive = selectedAlbum === album;
              const count =
                album === "Semua"
                  ? items.length
                  : items.filter(
                      (i) => (i.album_name?.trim() || "Umum") === album
                    ).length;

              return (
                <button
                  key={album}
                  type="button"
                  onClick={() => setSelectedAlbum(album)}
                  className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full transition-all duration-200 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-[#0068f0] text-white"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white"
                  }`}
                >
                  <Images className="w-3.5 h-3.5" />
                  <span>{album}</span>
                  <span
                    className={`ml-1 text-[10px] px-1.5 py-0.2 rounded-full ${
                      isActive
                        ? "bg-white/25 text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Precision Grid: aspect-square, consistent rounded-2xl, gap-6, no heavy shadows */}
      {filteredItems.length === 0 ? (
        <div className="py-16 text-center text-xs text-slate-400 italic bg-slate-50/50 rounded-2xl border border-slate-200">
          Tidak ada foto dalam album &quot;{selectedAlbum}&quot;.
        </div>
      ) : (
        <div className={`grid grid-cols-2 gap-4 ${isFeatured ? "lg:grid-cols-4" : "md:grid-cols-3"}`}>
          {filteredItems.map((item, index) => (
            <button
              type="button"
              key={item.id}
              onClick={() => setSelectedItem(item)}
              className={`group relative aspect-square rounded-3xl overflow-hidden cursor-pointer border-4 border-white bg-slate-100 text-left shadow-[0_14px_28px_-14px_rgb(20_80_170/0.5)] hover:-translate-y-1 transition-transform duration-300 ${
                isFeatured && index === 0 ? "col-span-2 row-span-2" : ""
              }`}
            >
              <SafeImage
                src={item.image_url}
                alt={item.judul_foto}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              />
              
              {/* Subtle Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300" />

              {/* Album badge on top left */}
              <div className="absolute top-3 left-3 right-3">
                <span className="inline-block max-w-full truncate px-2.5 py-1 bg-slate-950/65 rounded-full text-white text-[11px] font-medium">
                  {item.album_name || "Umum"}
                </span>
              </div>

              {/* Hover Indicator */}
              <div className="absolute bottom-4 right-4 p-2 bg-[#0068f0] rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <ZoomIn className="w-4 h-4" />
              </div>

              {/* Caption */}
              <div className="absolute bottom-0 inset-x-0 p-5 text-white">
                <h4 className="pr-10 text-sm sm:text-base font-semibold leading-snug">
                  {item.judul_foto}
                </h4>
                {item.deskripsi && (
                  <p className="text-xs text-slate-300 line-clamp-1 mt-1 font-normal">
                    {item.deskripsi}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-slate-900 rounded-3xl overflow-hidden border border-slate-800"
            role="dialog"
            aria-modal="true"
            aria-label={selectedItem.judul_foto}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-4 right-4 z-10 p-2.5 bg-black/60 text-white rounded-full hover:bg-black/90 transition-colors cursor-pointer"
              aria-label="Tutup preview"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative w-full h-[55vh] sm:h-[65vh] bg-black">
              <SafeImage
                src={selectedItem.image_url}
                alt={selectedItem.judul_foto}
                fill
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-contain"
              />
            </div>

            <div className="p-6 text-white border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="inline-block px-2.5 py-0.5 mb-1.5 bg-slate-800 rounded-full text-slate-300 text-[10px] font-bold uppercase tracking-wider">
                  Album: {selectedItem.album_name || "Umum"}
                </div>
                <h3 className="text-lg font-bold">
                  {selectedItem.judul_foto}
                </h3>
                {selectedItem.deskripsi && (
                  <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                    {selectedItem.deskripsi}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
