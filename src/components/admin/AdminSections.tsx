"use client";

import React from "react";
import { AdminData } from "@/components/admin/AdminData";
import { GalleryManager } from "@/components/admin/GalleryManager";
import { MitraManager } from "@/components/admin/MitraManager";
import { SettingsTabsForm } from "@/components/admin/SettingsTabsForm";
import { SpecialLinksManager } from "@/components/admin/SpecialLinksManager";
import { StaffManager } from "@/components/admin/StaffManager";
import { paths, type ItemResult, type ListResult } from "@/lib/api";
import type { GalleryItem, Mitra, Settings, SpecialLink, Staff } from "@/types/database";

export function GallerySection() {
  return (
    <AdminData<ListResult<GalleryItem>> path={paths.query("gallery", { all: 1 })}>
      {({ data }, reload) => <GalleryManager initialItems={data} onChanged={reload} />}
    </AdminData>
  );
}

export function StaffSection() {
  return (
    <AdminData<ListResult<Staff>> path={paths.query("staff", { all: 1 })}>
      {({ data }, reload) => <StaffManager initialStaff={data} onChanged={reload} />}
    </AdminData>
  );
}

export function SpecialLinksSection() {
  return (
    <AdminData<ListResult<SpecialLink>> path={paths.query("special_links", { all: 1 })}>
      {({ data }, reload) => <SpecialLinksManager initialLinks={data} onChanged={reload} />}
    </AdminData>
  );
}

export function MitraSection() {
  return (
    <AdminData<ListResult<Mitra>> path={paths.query("mitra", { all: 1 })}>
      {({ data }, reload) => <MitraManager initialItems={[...data].reverse()} onChanged={reload} />}
    </AdminData>
  );
}

export function SettingsSection() {
  return (
    <AdminData<ItemResult<Settings | null>> path={paths.query("settings")}>
      {({ data }) => <SettingsTabsForm initialSettings={data} />}
    </AdminData>
  );
}
