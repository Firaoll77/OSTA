'use client';

import { useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

interface ScrollWaveDividerProps {
  /** Background color of the section above this divider */
  from: string;
  /** Background color of the section below this divider */
  to: string;
  /** Mirror the S-curve horizontally so consecutive seams alternate */
  flip?: boolean;
}

/**
 * Native scroll-linked + mouse-interactive SVG wave divider.
 * - Morphs flat -> wave -> settle as you scroll down, reversing 1:1 on scroll up.
 * - Responds to mouse position across the seam with a damped spring ripple.
 * - GPU-composited and respects prefers-reduced-motion.
 */
export default function ScrollWaveDivider({
  from,
  to,
  flip = false,
}: ScrollWaveDividerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  // Normalized mouse position (-1 .. 1 horizontally, -1 .. 1 vertically)
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const mouseX = useSpring(rawMouseX, { stiffness: 140, damping: 20, mass: 0.5 });
  const mouseY = useSpring(rawMouseY, { stiffness: 160, damping: 18, mass: 0.5 });

  // Scroll-driven wave amplitude and drift
  const scrollScaleY = useTransform(
    scrollYProgress,
    [0, 0.35, 0.65, 1],
    [0.08, 1, 1, 0.14]
  );
  const scrollX = useTransform(
    scrollYProgress,
    [0, 1],
    flip ? [-24, 24] : [24, -24]
  );

  // Combine scroll drift with gentle mouse-follow shift
  const combinedX = useTransform([scrollX, mouseX], ([sx, mx]: number[]) => sx + mx * 42);
  const combinedScaleY = useTransform(
    [scrollScaleY, mouseY],
    ([sy, my]: number[]) => Math.max(0.08, Math.min(1.35, sy + (hovered ? my * 0.28 : 0)))
  );
  const skewX = useTransform(mouseX, [-1, 1], [-3.5, 3.5]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    rawMouseX.set(nx);
    rawMouseY.set(ny);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rawMouseX.set(0);
    rawMouseY.set(0);
  };

  return (
    <div
      ref={ref}
      aria-hidden="true"
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full overflow-hidden leading-none select-none h-12 sm:h-16 lg:h-[88px] cursor-default"
      style={{
        backgroundColor: from,
        marginTop: '-1px',
        marginBottom: '-1px',
      }}
    >
      <motion.div
        className="absolute inset-0 -mx-[6%] w-[112%] h-full will-change-transform"
        style={{
          transformOrigin: 'bottom center',
          scaleY: prefersReducedMotion ? 0.55 : combinedScaleY,
          x: prefersReducedMotion ? 0 : combinedX,
          skewX: prefersReducedMotion ? 0 : skewX,
        }}
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block w-full h-full"
          style={flip ? { transform: 'scaleX(-1)' } : undefined}
        >
          <path
            d="M0,48 C240,122 480,122 720,62 C960,2 1200,2 1440,56 L1440,120 L0,120 Z"
            fill={to}
          />
        </svg>
      </motion.div>
    </div>
  );
}
