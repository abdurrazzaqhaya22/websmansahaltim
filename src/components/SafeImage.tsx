"use client";

import React, { useState } from "react";
import Image, { type ImageProps } from "next/image";

type SafeImageProps = Omit<ImageProps, "src" | "onError"> & {
  src: string;
};

/** Gambar yang gagal dimuat diganti latar lembut, bukan ikon gambar rusak. */
export function SafeImage({ src, alt, className, ...props }: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <span
        role="img"
        aria-label={alt}
        className="absolute inset-0 bg-gradient-to-br from-[#cfe7ff] to-[#8fc8ff]"
      />
    );
  }

  return <Image {...props} src={src} alt={alt} className={className} onError={() => setFailedSrc(src)} />;
}
