'use client';

import Link from 'next/link';

interface InteractiveCtaProps {
  label: string;
  hoverLabel?: string;
  href?: string;
  type?: 'button' | 'submit';
  variant?: 'primary' | 'secondary' | 'disabled';
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * Pill CTA modeled on the Sergushkin "Interaction with CTA" motion:
 * - Primary rests as a dark pill with a small accent dot on the right.
 * - On hover/focus-visible, the surface sweeps to the primary accent,
 *   the label rolls vertically to `hoverLabel`, and the dot expands into
 *   a dark circle containing a right-pointing arrow.
 */
export default function InteractiveCta({
  label,
  hoverLabel,
  href,
  type = 'button',
  variant = 'primary',
  disabled = false,
  onClick,
  className = '',
}: InteractiveCtaProps) {
  const isDisabled = disabled || variant === 'disabled';

  if (isDisabled) {
    return (
      <button
        type={type}
        disabled
        aria-disabled="true"
        className={`inline-flex min-h-[52px] w-fit cursor-not-allowed items-center justify-center rounded-full border border-border bg-muted/80 px-7 py-3 text-base font-medium text-muted-foreground opacity-70 ${className}`}
      >
        {label}
      </button>
    );
  }

  if (variant === 'secondary') {
    const secondaryClasses = `group inline-flex min-h-[52px] w-fit items-center gap-2.5 rounded-full border border-border bg-card/90 px-6 py-3 text-base font-medium text-foreground transition-colors duration-200 hover:border-foreground/30 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 active:scale-[0.97] ${className}`;
    const secondaryContent = (
      <>
        <span>{label}</span>
        <svg
          aria-hidden="true"
          className="h-4 w-4 text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-1 group-hover:text-foreground"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.75}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
      </>
    );

    if (href) {
      return (
        <Link href={href} className={secondaryClasses}>
          {secondaryContent}
        </Link>
      );
    }

    return (
      <button type={type} onClick={onClick} className={secondaryClasses}>
        {secondaryContent}
      </button>
    );
  }

  // Primary CTA: clean pill with arrow at rest; sweeps fill, rolls label, and reveals arrow circle on hover
  const primaryClasses = `group relative inline-flex min-h-[52px] w-fit items-center gap-3 overflow-hidden rounded-full border border-primary/35 bg-card pl-7 pr-3 py-2 text-base font-medium text-foreground transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:border-primary focus-visible:bg-primary focus-visible:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 active:scale-[0.97] motion-reduce:transition-none ${className}`;

  const altText = hoverLabel || label;

  const primaryContent = (
    <>
      <span className="relative block overflow-hidden leading-tight">
        <span className="block transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transform-none">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-full block transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:hidden"
        >
          {altText}
        </span>
      </span>

      <span
        aria-hidden="true"
        className="relative flex h-9 w-9 shrink-0 items-center justify-center"
      >
        {/* Circle reveals on hover/focus without showing a dot at rest */}
        <span className="absolute inset-0 scale-0 rounded-full bg-primary-foreground opacity-0 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 motion-reduce:scale-100 motion-reduce:opacity-100" />

        {/* Arrow visible at rest, settles into the dark circle on hover */}
        <svg
          className="relative z-10 h-4 w-4 text-primary transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
      </span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={primaryClasses}>
        {primaryContent}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={primaryClasses}>
      {primaryContent}
    </button>
  );
}
