"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ExternalLink,
  House,
  Images,
  LockKeyhole,
  Newspaper,
  School,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { DynamicIcon } from "./DynamicIcon";
import type { SpecialLink } from "@/types/database";

const navLinks = [
  { label: "Beranda", short: "Beranda", href: "/", icon: House },
  { label: "Profil Sekolah", short: "Profil", href: "/profil", icon: School },
  { label: "Guru & Staf", short: "Guru", href: "/guru-staf", icon: Users },
  { label: "Berita", short: "Berita", href: "/berita", icon: Newspaper },
  { label: "Galeri", short: "Galeri", href: "/galeri", icon: Images },
];

function isActiveLink(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/** Sidebar di layar lebar, bilah bawah di ponsel dan tablet. */
export function Navbar() {
  const pathname = usePathname() || "";

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-r border-white bg-white/60 p-5 lg:flex">
        <Link href="/" className="flex items-center gap-3 rounded-2xl px-1 py-2">
          <Image src="/logo.png" alt="" width={56} height={56} priority className="h-14 w-14 shrink-0 drop-shadow-md" />
          <span className="leading-tight">
            <span className="block text-lg font-bold tracking-tight">SMANSA</span>
            <span className="block text-xs text-slate-500">Halmahera Timur</span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="mt-6 space-y-1">
          {navLinks.map(({ label, href, icon: Icon }) => {
            const active = isActiveLink(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 items-center gap-3.5 rounded-2xl px-4 text-sm transition-colors ${
                  active
                    ? "bg-gradient-to-r from-[#cde5ff] to-[#e4f1ff] font-semibold text-[#005bd3]"
                    : "text-slate-700 hover:bg-white"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-8">
          <div className="rounded-3xl bg-gradient-to-br from-[#d5eaff] to-[#b9dcff] p-5">
            <span className="orb orb-amber !h-11 !w-11" aria-hidden="true">
              <Sparkles className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-semibold">Fadel Dela Na Mafia</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              Semboyan keluarga besar SMA Negeri 1 Halmahera Timur.
            </p>
          </div>
          <Link
            href="/admin"
            className="mt-3 flex min-h-11 items-center gap-3 rounded-2xl px-4 text-sm text-slate-600 hover:bg-white"
          >
            <LockKeyhole className="h-4 w-4" aria-hidden="true" />
            Portal Admin
          </Link>
        </div>
      </aside>

      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-3 bottom-3 z-40 flex justify-between rounded-3xl border border-white bg-white/95 p-1.5 shadow-[0_12px_32px_-8px_rgb(20_80_170/0.45)] lg:hidden"
      >
        {navLinks.map(({ short, href, icon: Icon }) => {
          const active = isActiveLink(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] ${
                active ? "bg-[#dcedff] font-semibold text-[#005bd3]" : "text-slate-600"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {short}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

export function TopBar({ specialLinks = [] }: { specialLinks?: SpecialLink[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative z-30 px-4 py-4 sm:px-6 lg:px-8 lg:py-5">
      <div className="mx-auto flex w-full max-w-[1360px] items-center justify-between gap-3">
        <Link href="/" className="flex shrink-0 items-center gap-2 lg:hidden" aria-label="Beranda SMAN 1 Halmahera Timur">
          <Image src="/logo.png" alt="" width={44} height={44} priority className="h-11 w-11" />
          <span className="hidden text-sm font-bold sm:block">SMANSA Haltim</span>
        </Link>

        <form action="/berita/" className="relative w-full max-w-md" role="search">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
          <input
            type="search"
            name="q"
            aria-label="Cari berita dan pengumuman"
            placeholder="Cari berita..."
            className="h-12 w-full rounded-full border border-white bg-white/85 pl-12 pr-4 text-sm shadow-[0_8px_20px_-12px_rgb(20_80_170/0.4)] placeholder:text-slate-500"
          />
        </form>

        <div className="relative shrink-0" ref={ref}>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label="Pintasan layanan"
            className="flex h-12 cursor-pointer items-center gap-2 rounded-full border border-white bg-white/85 px-4 text-sm font-medium shadow-[0_8px_20px_-12px_rgb(20_80_170/0.4)] hover:bg-white"
          >
            <Sparkles className="h-4 w-4 text-[#f39208]" aria-hidden="true" />
            <span className="hidden sm:inline">Pintasan</span>
            <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-3xl border border-white bg-white p-2 shadow-[0_20px_44px_-12px_rgb(20_80_170/0.45)]">
              {specialLinks.length === 0 && (
                <p className="px-4 py-3 text-sm text-slate-500">Belum ada tautan layanan aktif.</p>
              )}
              {specialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url_tujuan}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center gap-3 rounded-2xl px-4 py-2 text-sm hover:bg-slate-100"
                >
                  <DynamicIcon name={link.icon} className="h-4 w-4 shrink-0 text-[#0068f0]" />
                  <span className="flex-1">{link.nama_link}</span>
                  <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                </a>
              ))}
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center gap-3 rounded-2xl px-4 text-sm hover:bg-slate-100 lg:hidden"
              >
                <LockKeyhole className="h-4 w-4 text-[#0068f0]" aria-hidden="true" />
                Portal Admin
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
