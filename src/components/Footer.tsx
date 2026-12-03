"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { SafeImage } from "@/components/SafeImage";
import { ArrowUpRight, Handshake } from "lucide-react";
import type { Settings, Mitra } from "@/types/database";

interface FooterProps {
  settings: Settings | null;
  mitraList?: Mitra[];
}

const subscribeNever = () => () => {};

export function Footer({ settings, mitraList = [] }: FooterProps) {
  // Halaman dibuat saat build, jadi tahun dibaca di browser.
  const currentYear = useSyncExternalStore(subscribeNever, () => new Date().getFullYear(), () => null);

  return (
    <footer className="mt-auto border-t border-white bg-white/60">
      {/* Mitra / Supported By Section */}
      {mitraList && mitraList.length > 0 && (
        <div className="py-10">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            <h2 className="flex items-center justify-center gap-2 text-base font-semibold">
              <Handshake className="w-5 h-5 text-[#0068f0]" aria-hidden="true" />
              Mitra kerja sama
            </h2>

            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              {mitraList.map((m) => (
                <div
                  key={m.id}
                  className="group relative flex items-center justify-center p-3 card-soft"
                  title={m.nama}
                >
                  <div className="relative w-28 sm:w-36 h-12">
                    <SafeImage
                      src={m.logo_url}
                      alt={m.nama}
                      fill
                      sizes="144px"
                      className="object-contain"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          
          {/* Identity */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 bg-white rounded-full p-0.5 shrink-0 overflow-hidden border border-slate-200">
                <Image
                  src="/logo.png"
                  alt="Logo SMAN 1 Halmahera Timur"
                  fill
                  sizes="48px"
                  className="object-contain"
                />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 tracking-tight leading-tight">
                  SMAN 1 HALMAHERA TIMUR
                </h3>
                <p className="text-xs text-slate-500">
                  Fadel Dela Na Mafia
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed max-w-sm">
              Lembaga pendidikan menengah atas yang berkomitmen mengantarkan putra-putri Halmahera Timur meraih keunggulan akademik, keluhuran moral, dan kesiapan berkontribusi bagi masyarakat.
            </p>
            <div className="pt-1 text-xs text-slate-400">
              <span>Akreditasi: <strong className="text-slate-700">{settings?.akreditasi || "A"}</strong> &bull; NPSN: <strong className="text-slate-700">{settings?.npsn || "60201362"}</strong></span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-sm font-semibold">
              Navigasi
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link href="/" className="hover:text-[#005bd3] transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/profil" className="hover:text-[#005bd3] transition-colors">
                  Profil & Sejarah
                </Link>
              </li>
              <li>
                <Link href="/guru-staf" className="hover:text-[#005bd3] transition-colors">
                  Dewan Guru & Staf
                </Link>
              </li>
              <li>
                <Link href="/berita" className="hover:text-[#005bd3] transition-colors">
                  Warta & Pengumuman
                </Link>
              </li>
              <li>
                <Link href="/galeri" className="hover:text-[#005bd3] transition-colors">
                  Galeri Sekolah
                </Link>
              </li>
            </ul>
          </div>

          {/* Alamat & Kontak */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-sm font-semibold">
              Lokasi & Kontak
            </h4>
            <div className="space-y-1.5 text-sm text-slate-600 leading-relaxed">
              <p>{settings?.alamat || "Desa Sailal, Kec. Maba, Kab. Halmahera Timur, Maluku Utara"}</p>
              <p>Telepon: {settings?.telepon || "(0924) 21008"}</p>
              <p>Email: {settings?.email || "info@sman1haltim.sch.id"}</p>
            </div>
            <div className="pt-2">
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:text-slate-600 transition-colors"
              >
                <span>Portal Administrasi</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="mt-14 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &copy; {currentYear} SMA Negeri 1 Halmahera Timur. Seluruh hak cipta dilindungi.
          </p>
          <p className="text-[11px]">
            Platform Pendidikan Digital
          </p>
        </div>
      </div>
    </footer>
  );
}