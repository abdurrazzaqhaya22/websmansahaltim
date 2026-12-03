import React from "react";
import { User } from "lucide-react";
import { SafeImage } from "@/components/SafeImage";
import { Tilt } from "@/components/Tilt";
import type { Staff } from "@/types/database";

interface StaffCardProps {
  staff: Staff;
}

export function StaffCard({ staff }: StaffCardProps) {
  return (
    <Tilt className="h-full" max={12}>
      <div className="card-soft flex h-full flex-col items-center p-6 text-center">
        <div className="rounded-full bg-gradient-to-br from-[#7cc0ff] to-[#0068f0] p-1.5 shadow-lg">
          <div className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-white bg-slate-100">
            {staff.foto_url ? (
              <SafeImage src={staff.foto_url} alt={staff.nama} fill sizes="112px" className="object-cover object-top" />
            ) : (
              <div className="grid h-full w-full place-items-center text-slate-400">
                <User className="h-10 w-10" aria-hidden="true" />
              </div>
            )}
          </div>
        </div>
        <h3 className="mt-5 font-semibold leading-snug">{staff.nama}</h3>
        <p className="mt-1 text-sm leading-snug text-slate-600">{staff.jabatan}</p>
      </div>
    </Tilt>
  );
}
