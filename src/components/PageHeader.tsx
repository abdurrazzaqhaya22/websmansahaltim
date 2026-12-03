import React from "react";
import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";

interface PageHeaderProps {
  crumb: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

export function PageHeader({ crumb, title, description, icon: Icon }: PageHeaderProps) {
  return (
    <header className="sky-panel relative overflow-hidden rounded-[2rem] p-6 sm:p-10">
      <span className="cloud right-[22%] top-8 hidden sm:block" aria-hidden="true" />
      <span className="cloud cloud-sm right-6 bottom-8 hidden sm:block" aria-hidden="true" />
      <div className="relative flex items-center justify-between gap-8">
        <div className="max-w-2xl">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-600">
            <Link href="/" className="hover:text-[#0068f0]">Beranda</Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-semibold text-slate-900">{crumb}</span>
          </nav>
          <h1 className="mt-4 text-balance text-3xl font-bold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg">
            {description}
          </p>
        </div>
        <span className="orb orb-blue orb-xl mr-6 hidden shrink-0 md:grid" aria-hidden="true">
          <Icon className="h-14 w-14" strokeWidth={1.8} />
        </span>
      </div>
    </header>
  );
}
