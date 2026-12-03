"use client";

import React from "react";
import { LoadError, LoadingBlocks } from "@/components/LoadState";
import { StaffCard } from "@/components/StaffCard";
import { paths, useApi, type ListResult } from "@/lib/api";
import type { Staff } from "@/types/database";

export function StaffContent() {
  const { data, loading, error, reload } = useApi<ListResult<Staff>>(paths.query("staff"));
  const staffList = data?.data ?? [];

  if (error && !data) return <LoadError message={error.message} onRetry={reload} />;
  if (!loading && staffList.length === 0) {
    return (
      <div className="py-24 text-center text-sm text-slate-400 italic card-soft">
        Daftar staf dan dewan guru sedang diperbarui.
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {loading && <LoadingBlocks count={4} />}
      {staffList.map((staff) => (
        <StaffCard key={staff.id} staff={staff} />
      ))}
    </div>
  );
}
