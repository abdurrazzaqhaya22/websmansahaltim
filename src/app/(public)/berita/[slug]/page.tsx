import { ArticleDetail } from "./ArticleDetail";

export const metadata = {
  title: "Warta Sekolah",
  description: "Warta resmi SMA Negeri 1 Halmahera Timur",
};

/**
 * Ekspor statis hanya membuat satu halaman cetakan, /berita/_/. Di cPanel,
 * api/berita.php menyajikannya untuk setiap /berita/<slug>/.
 */
export function generateStaticParams() {
  return [{ slug: "_" }];
}

export default function ArticlePage() {
  return <ArticleDetail />;
}
