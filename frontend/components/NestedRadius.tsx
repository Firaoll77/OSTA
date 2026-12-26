import React from 'react';

interface NestedRadiusProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Outer container border-radius in px (e.g. 12 for rounded-xl, 8 for rounded-lg) */
  outer?: number;
  /** Inner padding between outer and inner edges in px */
  padding?: number;
  /** Outer container border width in px */
  border?: number;
  /** Minimum inner radius floor in px (never let subtraction reach 0) */
  floor?: number;
  /** Independent radius used when gap >= outer radius (defaults to 8px) */
  independent?: number;
  children: React.ReactNode;
}

/**
 * Provides concentric CSS variables (--radius-outer, --pad, --radius-floor,
 * --radius-independent) to nested children using `.nested-radius`.
 */
export default function NestedRadius({
  outer = 12,
  padding = 4,
  border = 1,
  floor,
  independent = 8,
  style,
  className = '',
  children,
  ...props
}: NestedRadiusProps) {
  const totalGap = padding + border;
  const computedFloor = floor ?? Math.max(4, Math.round(outer / 2));
  const useIndependent = totalGap >= outer;

  return (
    <div
      className={className}
      style={
        {
          borderRadius: `${outer}px`,
          '--radius-outer': `${outer}px`,
          '--pad': `${useIndependent ? outer - independent : totalGap}px`,
          '--radius-floor': `${computedFloor}px`,
          '--radius-independent': `${independent}px`,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      {children}
    </div>
  );
}
