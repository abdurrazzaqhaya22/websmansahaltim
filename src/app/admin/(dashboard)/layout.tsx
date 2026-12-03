import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminSidebar } from "@/components/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let userEmail: string | null = null;

  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) userEmail = user.email || "Admin";
  } catch (error) {
    console.error("Admin dashboard layout auth check error:", error);
  }

  if (!userEmail) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2] flex flex-col lg:flex-row">
      <AdminSidebar userEmail={userEmail} />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}