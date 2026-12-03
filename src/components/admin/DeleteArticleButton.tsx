"use client";

import React, { useState } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { api } from "@/lib/api";

interface DeleteArticleButtonProps {
  id: string;
  judul: string;
  onDeleted: () => void;
}

export function DeleteArticleButton({ id, judul, onDeleted }: DeleteArticleButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    const confirmed = window.confirm(`Apakah Anda yakin ingin menghapus artikel:\n"${judul}"?`);
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      await api.remove("articles", id);
      onDeleted();
    } catch (err) {
      alert("Gagal menghapus artikel: " + (err as Error).message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      className="p-1.5 text-red-500 hover:text-red-700 rounded hover:bg-red-50 transition-colors disabled:opacity-50 cursor-pointer"
      title="Hapus Artikel"
    >
      {isDeleting ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <Trash2 className="w-3.5 h-3.5" />
      )}
    </button>
  );
}

