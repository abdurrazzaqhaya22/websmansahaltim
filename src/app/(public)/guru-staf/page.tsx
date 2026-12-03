import React from "react";
import { Users } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StaffContent } from "./StaffContent";

export const metadata = {
  title: "Dewan Guru & Tenaga Kependidikan",
  description: "Daftar pendidik dan staf profesional SMA Negeri 1 Halmahera Timur.",
};

export default function GuruStafPage() {
  return (
    <div>
      <div className="space-y-8">
        
        <PageHeader
          crumb="Guru & Staf"
          title="Dewan Guru & Tenaga Kependidikan"
          description="Pendidik dan staf yang membimbing serta melayani seluruh warga SMA Negeri 1 Halmahera Timur."
          icon={Users}
        />

        <StaffContent />

      </div>
    </div>
  );
}