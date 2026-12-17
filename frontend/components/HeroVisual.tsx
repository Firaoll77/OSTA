'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Renders the OSTA hero courtyard scene with a palette-matched duotone base
 * and a single-pass halftone dot matrix (per effects.md) that fades into
 * the page background on the left and bottom edges.
 */
export default function HeroVisual() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let cancelled = false;
    const img = new Image();
    img.src = '/images/osta-hero.jpg';

    const renderHalftone = () => {
      if (cancelled || !img.complete || img.naturalWidth === 0) return;

      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.floor(rect.width);
      const height = Math.floor(rect.height);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Cell size scaled cleanly for desktop and mobile readability
      const cell = width < 640 ? 5 : 6;
      const cols = Math.floor(width / cell);
      const rows = Math.floor(height / cell);

      // Cover-fit image sampling into offscreen canvas once
      const samplerCanvas = document.createElement('canvas');
      samplerCanvas.width = cols;
      samplerCanvas.height = rows;
      const sampler = samplerCanvas.getContext('2d', { willReadFrequently: true });
      if (!sampler) return;

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = width / height;
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;

      if (imgRatio > boxRatio) {
        sw = img.naturalHeight * boxRatio;
        sx = (img.naturalWidth - sw) * 0.72; // anchor toward the right Odaa tree
      } else {
        sh = img.naturalWidth / boxRatio;
        sy = (img.naturalHeight - sh) * 0.4;
      }

      sampler.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
      const pixels = sampler.getImageData(0, 0, cols, rows).data;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const r = pixels[i];
          const g = pixels[i + 1];
          const b = pixels[i + 2];

          const light = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

          // Skip very dark shadow pixels on #1B1D20 deep charcoal canvas
          if (light < 0.12) continue;

          // Fade dots smoothly on the left text zone and bottom edge
          const nx = x / cols;
          const ny = y / rows;
          const leftStart = width < 768 ? 0.05 : 0.22;
          const leftSpan = width < 768 ? 0.35 : 0.32;
          const leftFade = Math.min(1, Math.max(0, (nx - leftStart) / leftSpan));
          const bottomFade = Math.min(1, Math.max(0, (1 - ny) / 0.18));
          const alpha = leftFade * bottomFade;
          if (alpha <= 0.02) continue;

          // Halftone dot radius follows brightness (per effects.md)
          const radius = Math.min(cell * 0.44, light * cell * 0.46) * alpha;
          if (radius < 0.45) continue;

          // Foliage pixels take Calcite orange (#FD7B41); stone/timber takes Calcite warm stone (#DDDCDB)
          const isFoliage = g > r + 4 && g >= b;
          ctx.fillStyle = isFoliage
            ? `rgba(253, 123, 65, ${(0.56 * alpha).toFixed(2)})`
            : `rgba(221, 220, 219, ${(0.32 * alpha).toFixed(2)})`;

          ctx.beginPath();
          ctx.arc(x * cell + cell * 0.5, y * cell + cell * 0.5, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      setReady(true);
    };

    img.onload = renderHalftone;
    if (img.complete) renderHalftone();

    const ro = new ResizeObserver(() => {
      if (img.complete) renderHalftone();
    });
    ro.observe(container);

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Duotone photographic underlayer masked into #1B1D20 */}
      <div
        data-depth="-0.18"
        className="absolute -inset-[6%] will-change-transform"
      >
        <img
          src="/images/osta-hero.jpg"
          alt=""
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-[72%_center] opacity-[0.28] grayscale contrast-[1.15]"
          style={{
            maskImage:
              'linear-gradient(to right, transparent 10%, rgba(0,0,0,0.6) 46%, #000 78%), linear-gradient(to top, transparent 3%, #000 26%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 10%, rgba(0,0,0,0.6) 46%, #000 78%), linear-gradient(to top, transparent 3%, #000 26%)',
            maskComposite: 'intersect',
            WebkitMaskComposite: 'source-in',
          }}
        />
      </div>

      {/* Subtle Calcite terracotta & peach atmospheric keylight */}
      <div
        data-depth="0.24"
        className="absolute -inset-[6%] bg-[radial-gradient(ellipse_60%_65%_at_76%_46%,rgba(253,123,65,0.14),rgba(237,191,155,0.06)_45%,transparent_72%)] will-change-transform"
      />

      {/* Orbital arcs in Calcite orange & warm peach */}
      <div
        data-depth="0.42"
        data-rotate="22"
        className="absolute right-[6%] top-[10%] hidden aspect-square w-[min(42vw,440px)] rounded-full border border-[#FD7B41]/30 will-change-transform md:block"
      />
      <div
        data-depth="0.68"
        data-rotate="-18"
        className="absolute right-[14%] top-[18%] hidden aspect-square w-[min(28vw,300px)] rounded-full border border-[#EDBF9B]/20 will-change-transform md:block"
      />

      {/* Halftone dot canvas on an intermediate depth plane */}
      <div
        data-depth="0.48"
        className="absolute -inset-[4%] will-change-transform"
      >
        <canvas
          ref={canvasRef}
          className={`h-full w-full transition-opacity duration-300 ${
            ready ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      {/* Text-zone legibility scrim so copy stays crisp on all viewports */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#1B1D20] via-[#1B1D20]/88 to-transparent sm:via-[#1B1D20]/70"
      />
    </div>
  );
}
