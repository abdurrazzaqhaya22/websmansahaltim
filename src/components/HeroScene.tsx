"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";

type Status = "loading" | "ready" | "unsupported";

export function HeroScene({ className = "" }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const jumpRef = useRef<() => void>(() => {});
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    let cancelled = false;
    let cleanup = () => {};

    // Three.js dimuat terpisah agar halaman tampil lebih dulu.
    import("@/lib/hero-scene")
      .then(({ createHeroScene }) => {
        if (cancelled) return;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const scene = createHeroScene(canvas, reduced);
        jumpRef.current = scene.jump;

        let visible = true;
        const sync = () => {
          if (visible && !document.hidden) scene.start();
          else scene.stop();
        };
        const io = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          sync();
        });
        io.observe(wrap);

        const onMove = (e: PointerEvent) =>
          scene.point(
            (e.clientX / window.innerWidth) * 2 - 1,
            (e.clientY / window.innerHeight) * 2 - 1
          );
        window.addEventListener("pointermove", onMove, { passive: true });
        document.addEventListener("visibilitychange", sync);
        setStatus("ready");

        cleanup = () => {
          io.disconnect();
          window.removeEventListener("pointermove", onMove);
          document.removeEventListener("visibilitychange", sync);
          scene.dispose();
        };
      })
      .catch(() => {
        if (!cancelled) setStatus("unsupported");
      });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <div ref={wrapRef} className={className}>
      <canvas
        ref={canvasRef}
        onClick={() => jumpRef.current()}
        role="img"
        aria-label="Maskot burung julang Papua (taun-taun) berseragam SMA di depan gedung sekolah di atas pulau"
        className={`block h-full w-full transition-opacity duration-700 ${
          status === "ready" ? "opacity-100" : "opacity-0"
        }`}
      />
      {status === "unsupported" && (
        <div className="absolute inset-0 grid place-items-center">
          <Image src="/logo.png" alt="Logo SMAN 1 Halmahera Timur" width={240} height={240} />
        </div>
      )}
    </div>
  );
}
