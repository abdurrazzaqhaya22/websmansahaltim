"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AdminSidebar } from "@/components/AdminSidebar";
import { LoadError } from "@/components/LoadState";
import { paths, useApi, type AdminUser } from "@/lib/api";

/**
 * Pemeriksaan ini hanya mengatur tampilan. Data tetap dijaga di server: setiap
 * permintaan admin diverifikasi oleh API PHP.
 */
export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data, error, reload } = useApi<{ user: AdminUser }>(paths.session, { cached: false });
  const signedOut = error?.status === 401;

  useEffect(() => {
    if (signedOut) router.replace(`/admin/login?redirectTo=${encodeURIComponent(pathname || "/admin")}`);
  }, [signedOut, router, pathname]);

  if (error && !signedOut && !data) {
    return (
      <div className="mx-auto w-full max-w-lg p-6">
        <LoadError message={error.message} onRetry={reload} />
      </div>
    );
  }
  if (!data || signedOut) {
    return <p className="p-10 text-center text-sm text-gray-500" role="status">Memeriksa sesi…</p>;
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2] flex flex-col lg:flex-row">
      <AdminSidebar userEmail={data.user.email} />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}
