import { paths, useApi, type ItemResult } from "@/lib/api";
import type { Article, Mitra, Settings, SpecialLink } from "@/types/database";

interface SiteData {
  settings: Settings | null;
  special_links: SpecialLink[];
  mitra: Mitra[];
  announcement: Article | null;
}

/** Data yang dipakai di semua halaman publik. */
export function useSiteData() {
  const state = useApi<ItemResult<SiteData>>(paths.query("site"));
  return { ...state, data: state.data?.data ?? null };
}
