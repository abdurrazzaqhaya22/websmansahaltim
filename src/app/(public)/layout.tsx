import React from "react";
import { createClient } from "@/lib/supabase/server";
import { Navbar, TopBar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AnnouncementPopup } from "@/components/AnnouncementPopup";
import type { Settings, SpecialLink, Article, Mitra } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let settings: Settings | null = null;
  let specialLinks: SpecialLink[] = [];
  let latestAnnouncement: Article | null = null;
  let mitraList: Mitra[] = [];

  try {
    const supabase = await createClient();

    // Fetch settings
    const { data: settingsData } = await supabase
      .from("settings")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (settingsData) settings = settingsData as Settings;

    // Fetch active special links
    const { data: linksData } = await supabase
      .from("special_links")
      .select("*")
      .eq("is_active", true)
      .order("urutan", { ascending: true });

    if (linksData) specialLinks = linksData as SpecialLink[];

    // Fetch latest announcement for pop-up
    const { data: announcementData } = await supabase
      .from("articles")
      .select("*")
      .eq("tipe", "pengumuman")
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (announcementData) latestAnnouncement = announcementData as Article;

    // Fetch mitra logos
    const { data: mitraData } = await supabase
      .from("mitra")
      .select("*")
      .order("created_at", { ascending: true });

    if (mitraData) mitraList = mitraData as Mitra[];
  } catch (err) {
    console.error("PublicLayout error:", err);
  }

  return (
    <div className="smansa-app min-h-screen lg:flex">
      <Navbar />
      <div className="flex min-w-0 flex-1 flex-col pb-24 lg:pb-0">
        <TopBar specialLinks={specialLinks} />
        <main className="flex-1 px-4 pb-16 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1360px]">{children}</div>
        </main>
        <Footer settings={settings} mitraList={mitraList} />
      </div>
      <AnnouncementPopup announcement={latestAnnouncement} />
    </div>
  );
}