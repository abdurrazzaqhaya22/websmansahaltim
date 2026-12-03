import React from "react";
import { StaffSection } from "@/components/admin/AdminSections";

export const metadata = {
  title: "Kelola Guru & Staf | Admin SMAN 1 Halmahera Timur",
};

export default function AdminGuruStafPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#122238]">
          Kelola Dewan Guru & Tenaga Kependidikan
        </h1>
        <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
          Atur nama pengajar, jabatan, foto, urutan penampilan, dan status aktif.
        </p>
      </div>

      <StaffSection />
    </div>
  );
}

