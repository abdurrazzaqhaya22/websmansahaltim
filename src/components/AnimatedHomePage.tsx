"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  Camera,
  ChevronRight,
  Fingerprint,
  GraduationCap,
  Users,
} from "lucide-react";
import { ArticleCard } from "@/components/ArticleCard";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import { HeroScene } from "@/components/HeroScene";
import { SafeImage } from "@/components/SafeImage";
import { Tilt } from "@/components/Tilt";
import { LoadingBlocks } from "@/components/LoadState";
import { articleUrl } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Settings, Article, GalleryItem } from "@/types/database";

interface AnimatedHomePageProps {
  settings: Settings | null;
  articles: Article[];
  announcements: Article[];
  gallery: GalleryItem[];
  /** Data masih dimuat: tampilkan kotak tunggu, bukan isi cadangan. */
  loading?: boolean;
}

const DIMENSIONS = [
  { title: "Beriman & Bertakwa", desc: "Berakhlak mulia kepada Tuhan dan sesama.", color: "#0068f0" },
  { title: "Berkebinekaan Global", desc: "Menghargai warisan kearifan lokal dan keterbukaan dunia.", color: "#16a653" },
  { title: "Gotong Royong", desc: "Kolaborasi aktif dan kepedulian sosial.", color: "#f39208" },
  { title: "Mandiri & Tangguh", desc: "Bertanggung jawab atas proses belajar pribadi.", color: "#ee4b48" },
  { title: "Bernalar Kritis", desc: "Memproses informasi objektif dan memecahkan masalah.", color: "#7a5cf0" },
  { title: "Kreatif & Inovatif", desc: "Gagasan dan karya orisinal yang berdaya guna.", color: "#0fa3b1" },
  { title: "Terampil & Tanggap", desc: "Literasi digital dan kecakapan abad ke-21.", color: "#e0559b" },
  { title: "Berprestasi Unggul", desc: "Semangat berkompetisi sportif dan berprestasi.", color: "#e0a800" },
];

const SHORTCUTS = [
  { title: "PPDB Online", desc: "Info pendaftaran siswa baru", href: "/berita?kategori=pengumuman", icon: GraduationCap, tone: "violet" },
  { title: "Dewan Pendidik", desc: "Direktori guru dan staf", href: "/guru-staf", icon: Users, tone: "coral" },
  { title: "Kurikulum & Riset", desc: "Struktur pembelajaran", href: "/profil", icon: BookOpen, tone: "green" },
  { title: "Galeri Sekolah", desc: "Kegiatan dan fasilitas", href: "/galeri", icon: Camera, tone: "amber" },
];

const subscribeNever = () => () => {};
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

function SectionTitle({ title, href, link }: { title: string; href?: string; link?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="text-balance text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
      {href && (
        <Link href={href} className="flex min-h-11 shrink-0 items-center gap-1 text-sm font-medium text-[#005bd3] hover:underline">
          {link} <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

/** Roda 8 dimensi: tiap ruas dapat dipilih untuk membaca penjelasannya. */
function DimensionWheel() {
  const [active, setActive] = useState(0);
  const current = DIMENSIONS[active];
  const circumference = 2 * Math.PI * 52;
  const segment = circumference / DIMENSIONS.length;

  return (
    <section className="card-soft p-6">
      <h2 className="font-bold">8 Dimensi Profil Lulusan</h2>
      <div className="relative mx-auto mt-4 h-44 w-44">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90 drop-shadow-md" aria-hidden="true">
          {DIMENSIONS.map((d, i) => (
            <circle
              key={d.title}
              cx="70"
              cy="70"
              r="52"
              fill="none"
              stroke={d.color}
              strokeWidth={i === active ? 22 : 14}
              strokeDasharray={`${segment - 4} ${circumference - segment + 4}`}
              strokeDashoffset={-i * segment}
              opacity={i === active ? 1 : 0.4}
              className="cursor-pointer transition-all duration-300"
              onClick={() => setActive(i)}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="text-4xl font-bold" style={{ color: current.color }}>{active + 1}</span>
        </div>
      </div>
      <div className="mt-3 min-h-20 text-center" aria-live="polite">
        <p className="font-semibold">{current.title}</p>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">{current.desc}</p>
      </div>
      <div className="mt-2 grid grid-cols-8">
        {DIMENSIONS.map((d, i) => (
          <button
            key={d.title}
            type="button"
            onClick={() => setActive(i)}
            aria-label={d.title}
            aria-pressed={i === active}
            className="grid h-10 cursor-pointer place-items-center"
          >
            <span
              className="h-3.5 w-3.5 rounded-full transition-transform"
              style={{ background: d.color, transform: i === active ? "scale(1.4)" : undefined }}
            />
          </button>
        ))}
      </div>
    </section>
  );
}

export function AnimatedHomePage({ settings, articles, announcements, gallery, loading = false }: AnimatedHomePageProps) {
  const greeting = useSyncExternalStore(subscribeNever, getGreeting, () => "Selamat datang");

  const kepsekName = settings?.nama_kepsek || "Drs. H. M. Taher, M.Pd.";
  const kepsekPhoto =
    settings?.foto_kepsek_url ||
    "https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=800&auto=format&fit=crop";
  const sambutan =
    settings?.sambutan_kepsek ||
    "Pendidikan adalah komitmen luhur menghadirkan masa depan berkarakter bagi putra-putri Halmahera Timur.";
  const visi =
    settings?.visi ||
    "Unggul dalam prestasi, memiliki karakter pembelajar, terampil dan kreatif menghargai keberagaman serta tangguh dan mandiri berdasarkan delapan dimensi profil lulusan.";

  const facts = [
    { value: "1989", label: "Berdiri sebagai SMA PGRI Buli", icon: CalendarDays, orb: "orb-blue" },
    { value: settings?.akreditasi || "A", label: "Akreditasi BAN-S/M", icon: Award, orb: "orb-amber" },
    { value: settings?.npsn || "60201362", label: "NPSN resmi", icon: Fingerprint, orb: "orb-violet" },
  ];

  return (
    <div className="space-y-12">
      <div className="grid gap-6 min-[100rem]:grid-cols-[minmax(0,1fr)_320px]">
        {/* Kolom utama */}
        <div className="min-w-0 space-y-10">
          <section className="sky-panel relative overflow-hidden rounded-[2.25rem] md:min-h-[500px]">
            <div className="relative z-10 p-7 pb-0 sm:p-10 sm:pb-0 md:max-w-[47%] md:pr-0 md:pb-10">
              <p className="font-medium text-[#004aad]">{greeting}, sobat SMANSA!</p>
              <h1 className="mt-3 text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl 2xl:text-[3.4rem]">
                Pendidikan Berkarakter,{" "}
                <span className="block text-[#0060e0]">Unggul &amp; Mandiri.</span>
              </h1>
              <p className="mt-5 max-w-sm leading-relaxed text-slate-700">
                Portal resmi SMA Negeri 1 Halmahera Timur. Tempat belajar yang berakar pada integritas, budi pekerti luhur, dan daya saing di Maluku Utara.
              </p>
              <div className="mt-7 flex flex-wrap gap-x-3 gap-y-4">
                <Link href="/profil" className="btn-3d">
                  Jelajahi Sekolah <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/berita" className="btn-3d btn-light">Baca Berita</Link>
              </div>
            </div>
            <HeroScene className="relative h-[380px] w-full md:absolute md:inset-y-0 md:right-0 md:h-full md:w-[52%]" />
          </section>

          <section>
            <SectionTitle title="Jelajahi sekolah" />
            <div className="grid grid-cols-2 gap-4 2xl:grid-cols-4">
              {SHORTCUTS.map(({ title, desc, href, icon: Icon, tone }) => (
                <Tilt key={title} max={14}>
                  <Link href={href} className={`tile-${tone} group flex h-full flex-col gap-4 p-5 sm:flex-row sm:items-center`}>
                    <span className={`orb orb-${tone} shrink-0 transition-transform group-hover:-translate-y-1`} aria-hidden="true">
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold leading-snug">{title}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-slate-600">{desc}</span>
                    </span>
                  </Link>
                </Tilt>
              ))}
            </div>
          </section>

        </div>

        {/* Kolom kanan */}
        <aside className="grid content-start gap-6 md:grid-cols-2 min-[100rem]:grid-cols-1">
          {loading ? <LoadingBlocks className="h-72" /> : (
          <section className="card-soft p-6">
            <div className="flex items-center gap-4">
              <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-100 shadow-lg">
                <SafeImage src={kepsekPhoto} alt={kepsekName} fill sizes="80px" className="object-cover object-top" />
              </div>
              <div>
                <h2 className="font-bold leading-snug">{kepsekName}</h2>
                <p className="mt-1 text-xs text-slate-500">Kepala Sekolah</p>
              </div>
            </div>
            <p className="mt-4 line-clamp-4 text-sm md:line-clamp-9 min-[100rem]:line-clamp-4 leading-relaxed text-slate-700">{sambutan}</p>
            <Link href="/profil#sambutan" className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-[#005bd3] hover:underline">
              Baca sambutan <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>
          )}

          <DimensionWheel />

          {announcements.length > 0 && (
            <section className="card-soft p-6 md:col-span-2 min-[100rem]:col-span-1">
              <h2 className="flex items-center gap-2 font-bold">
                <Bell className="h-5 w-5 text-[#f39208]" aria-hidden="true" /> Pengumuman
              </h2>
              <div className="mt-3 space-y-2">
                {announcements.slice(0, 2).map((item) => (
                  <a key={item.id} href={articleUrl(item.slug)} className="block rounded-2xl bg-slate-100 p-4 hover:bg-slate-200">
                    <span className="text-xs text-slate-500">{formatDate(item.created_at)}</span>
                    <span className="mt-1 line-clamp-2 block text-sm font-semibold leading-snug">{item.judul}</span>
                  </a>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>

          <section className="card-soft grid gap-6 p-6 sm:grid-cols-3 sm:p-8" aria-label="Fakta sekolah">
            {facts.map(({ value, label, icon: Icon, orb }) => (
              <div key={label} className="flex items-center gap-4">
                <span className={`orb ${orb} shrink-0`} aria-hidden="true"><Icon className="h-6 w-6" /></span>
                <span>
                  <span className="block text-2xl font-bold tracking-tight">{value}</span>
                  <span className="block text-xs leading-snug text-slate-600">{label}</span>
                </span>
              </div>
            ))}
          </section>

      <section>
        <SectionTitle title="Kabar terbaru" href="/berita" link="Semua berita" />
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3"><LoadingBlocks count={3} className="h-96" /></div>
        ) : articles.length === 0 ? (
          <p className="card-soft p-12 text-center text-slate-500">Belum ada berita yang dipublikasikan.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {articles.slice(0, 3).map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </section>

      {/* Foto keluarga besar + visi */}
      <section className="card-soft grid overflow-hidden lg:grid-cols-2">
        <div className="relative min-h-72 overflow-hidden lg:min-h-96">
          {/* Foto digeser agar tepi hitam di sisi kiri berkas asli tidak terlihat. */}
          <div className="absolute inset-y-0 -left-[18%] right-0">
            <Image
              src="/hero-bg.jpg"
              alt="Siswa-siswi SMA Negeri 1 Halmahera Timur melempar topi ke udara"
              fill
              sizes="(max-width: 1024px) 120vw, 800px"
              className="object-cover object-right"
            />
          </div>
        </div>
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <h2 className="text-xl font-bold text-[#005bd3]">Visi kami</h2>
          <p className="mt-4 text-lg font-medium leading-relaxed sm:text-xl">{visi}</p>
          <div className="mt-6">
            <Link href="/profil#visi-misi" className="btn-3d btn-light">
              Lihat misi dan tujuan <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section>
        <SectionTitle title="Potret SMANSA" href="/galeri" link="Buka galeri" />
        {loading ? <LoadingBlocks className="h-80" /> : <GalleryLightbox items={gallery} featured />}
      </section>

      <section className="flex items-center justify-between gap-12 overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-[#0a73ff] to-[#004fc4] p-8 text-white shadow-[inset_0_2px_0_rgb(255_255_255/0.35),0_24px_44px_-20px_rgb(0_70_190/0.7)] sm:p-12">
        <div className="min-w-0 max-w-2xl">
          <h2 className="text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Membangun Generasi Cerdas &amp; Berakhlak Luhur.
          </h2>
          <p className="mt-4 leading-relaxed text-[#e3f0ff]">
            Bergabunglah bersama keluarga besar SMA Negeri 1 Halmahera Timur di Desa Sailal, Kecamatan Maba.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/profil" className="btn-3d btn-light">Profil &amp; Sejarah</Link>
            <Link href="/guru-staf" className="btn-3d">Kenali Dewan Pendidik</Link>
          </div>
        </div>
        <Image
          src="/logo.png"
          alt=""
          width={260}
          height={260}
          className="hidden h-44 w-44 shrink-0 rotate-6 drop-shadow-2xl md:block xl:mr-6 xl:h-56 xl:w-56"
        />
      </section>
    </div>
  );
}
