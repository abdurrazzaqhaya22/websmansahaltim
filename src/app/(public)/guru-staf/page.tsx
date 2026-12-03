import React from "react";
import { Users } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { createClient } from "@/lib/supabase/server";
import { StaffCard } from "@/components/StaffCard";
import type { Staff } from "@/types/database";

export const metadata = {
  title: "Dewan Guru & Tenaga Kependidikan",
  description: "Daftar pendidik dan staf profesional SMA Negeri 1 Halmahera Timur.",
};

export const dynamic = "force-dynamic";

export default async function GuruStafPage() {
  const supabase = await createClient();

  const { data: staffData } = await supabase
    .from("staff")
    .select("*")
    .eq("status_aktif", true)
    .order("urutan", { ascending: true })
    .order("created_at", { ascending: true });

  const staffList = (staffData as Staff[]) || [];

  return (
    <div>
      <div className="space-y-8">
        
        <PageHeader
          crumb="Guru & Staf"
          title="Dewan Guru & Tenaga Kependidikan"
          description="Pendidik dan staf yang membimbing serta melayani seluruh civitas akademika SMA Negeri 1 Halmahera Timur."
          icon={Users}
        />

        {staffList.length === 0 ? (
          <div className="py-24 text-center text-sm text-slate-400 italic card-soft">
            Daftar staf dan dewan guru sedang diperbarui.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {staffList.map((staff) => (
              <StaffCard key={staff.id} staff={staff} />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}