'use client';

import { useEffect, useRef } from 'react';

interface HeroMomentumStageProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  damping?: number;
  pointerTilt?: boolean;
}

/**
 * Applies scroll-velocity inertia and damped pointer parallax across
 * descendant `[data-depth]` layers within the hero stage.
 */
export default function HeroMomentumStage({
  children,
  className = '',
  intensity = 0.9,
  damping = 0.1,
  pointerTilt = true,
}: HeroMomentumStageProps) {
  const stageRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const layers = Array.from(el.querySelectorAll<HTMLElement>('[data-depth]'));
    if (layers.length === 0) return;

    const clamp = (val: number, min: number, max: number) =>
      Math.min(max, Math.max(min, val));

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let scrollTarget = 0;
    let curScroll = 0;
    let velocity = 0;
    let rafId = 0;
    let lastScrollY = window.scrollY;

    const updateScrollTarget = () => {
      const rect = el.getBoundingClientRect();
      const span = window.innerHeight + rect.height;
      const progress = span > 0 ? clamp((window.innerHeight - rect.top) / span, 0, 1) : 0.5;
      scrollTarget = (progress - 0.5) * 2;
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerTilt || e.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = clamp(((e.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
      targetY = clamp(((e.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
      schedule();
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
      schedule();
    };

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollY;
      lastScrollY = y;
      velocity = clamp(velocity + dy * 0.006, -1.25, 1.25);
      updateScrollTarget();
      schedule();
    };

    const onResize = () => {
      updateScrollTarget();
      schedule();
    };

    function tick() {
      rafId = 0;
      const k = clamp(damping, 0.035, 0.25);
      curX += (targetX - curX) * k;
      curY += (targetY - curY) * k;
      curScroll += (scrollTarget - curScroll) * k;
      velocity *= 0.91;

      const scale = intensity * 30;
      layers.forEach((layer) => {
        const depth = Number(layer.dataset.depth || 1);
        const baseRotate = Number(layer.dataset.rotate || 0);

        const tx = curX * depth * scale * 0.42 + curScroll * depth * scale * 0.08;
        const ty =
          curY * depth * scale * 0.2 +
          curScroll * depth * scale * 0.24 +
          velocity * depth * scale * 0.76;
        const rx = -curY * depth * 4.2;
        const ry = curX * depth * 5.5;
        const rz = baseRotate + curX * depth * 1.2;

        layer.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
      });

      if (
        Math.abs(targetX - curX) > 0.004 ||
        Math.abs(targetY - curY) > 0.004 ||
        Math.abs(scrollTarget - curScroll) > 0.004 ||
        Math.abs(velocity) > 0.006
      ) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    updateScrollTarget();
    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    schedule();

    return () => {
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [intensity, damping, pointerTilt]);

  return (
    <section
      id="hero"
      ref={stageRef}
      style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
      className={className}
    >
      {children}
    </section>
  );
}
