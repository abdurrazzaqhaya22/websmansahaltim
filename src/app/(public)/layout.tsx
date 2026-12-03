"use client";

import React from "react";
import { Navbar, TopBar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AnnouncementPopup } from "@/components/AnnouncementPopup";
import { useSiteData } from "@/lib/site-data";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: site } = useSiteData();

  return (
    <div className="smansa-app min-h-screen lg:flex">
      <Navbar />
      <div className="flex min-w-0 flex-1 flex-col pb-24 lg:pb-0">
        <TopBar specialLinks={site?.special_links ?? []} />
        <main className="flex-1 px-4 pb-16 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1360px]">{children}</div>
        </main>
        <Footer settings={site?.settings ?? null} mitraList={site?.mitra ?? []} />
      </div>
      <AnnouncementPopup announcement={site?.announcement ?? null} />
    </div>
  );
}
