"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/api";

const inputClass =
  "w-full px-3 py-2.5 text-xs bg-[#FAF9F5] border border-[#D5D2C8] rounded-lg focus:outline-none focus:border-[#122238] focus:bg-white";

export default function AkunPage() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (next !== repeat) {
      setMessage({ ok: false, text: "Ulangi password baru dengan isi yang sama." });
      return;
    }
    setSaving(true);
    try {
      await api.changePassword(current, next);
      setCurrent("");
      setNext("");
      setRepeat("");
      setMessage({ ok: true, text: "Password berhasil diganti. Perangkat lain otomatis keluar." });
    } catch (err) {
      setMessage({ ok: false, text: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    { id: "current", label: "Password lama", value: current, set: setCurrent, auto: "current-password", min: 1 },
    { id: "next", label: "Password baru (minimal 10 karakter)", value: next, set: setNext, auto: "new-password", min: 10 },
    { id: "repeat", label: "Ulangi password baru", value: repeat, set: setRepeat, auto: "new-password", min: 10 },
  ];

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <h1 className="font-editorial text-2xl font-bold text-[#122238]">Ganti Password Admin</h1>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-[#E2DFD5] space-y-4">
        {message && (
          <p
            role="status"
            className={`p-3 text-xs rounded-lg border ${
              message.ok ? "bg-green-50 border-green-200 text-green-700" : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {message.text}
          </p>
        )}
        {fields.map((f) => (
          <div key={f.id} className="space-y-1.5">
            <label htmlFor={f.id} className="text-xs font-bold text-[#122238] block">{f.label}</label>
            <input
              id={f.id}
              type="password"
              required
              minLength={f.min}
              maxLength={72}
              autoComplete={f.auto}
              value={f.value}
              onChange={(e) => f.set(e.target.value)}
              className={inputClass}
            />
          </div>
        ))}
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#122238] hover:bg-[#1A3356] text-white text-xs font-bold rounded-lg disabled:opacity-60 cursor-pointer"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Simpan Password
        </button>
      </form>
    </div>
  );
}
