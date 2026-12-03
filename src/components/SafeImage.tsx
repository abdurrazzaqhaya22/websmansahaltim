"use client";

import React, { useState } from "react";
import Image, { type ImageProps } from "next/image";

type SafeImageProps = Omit<ImageProps, "src" | "onError" | "unoptimized"> & {
  src: string;
};

type Stage = "optimized" | "direct" | "failed";

/**
 * Gambar dengan pemuatan cadangan. Jika optimizer gagal (mis. Supabase lambat
 * dan melewati batas waktu), gambar dimuat langsung dari sumbernya. Jika itu
 * pun gagal, tampil latar lembut, bukan ikon gambar rusak.
 */
export function SafeImage({ src, alt, className, ...props }: SafeImageProps) {
  const [state, setState] = useState<{ src: string; stage: Stage }>({
    src,
    stage: "optimized",
  });
  const stage = state.src === src ? state.stage : "optimized";

  if (stage === "failed") {
    return (
      <span
        role="img"
        aria-label={alt}
        className="absolute inset-0 bg-gradient-to-br from-[#cfe7ff] to-[#8fc8ff]"
      />
    );
  }

  return (
    <Image
      key={stage}
      {...props}
      src={src}
      alt={alt}
      className={className}
      unoptimized={stage === "direct"}
      onError={() =>
        setState({ src, stage: stage === "optimized" ? "direct" : "failed" })
      }
    />
  );
}
