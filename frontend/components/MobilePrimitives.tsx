"use client";

import React, { useEffect, useRef, useState, useCallback } from 'react';

const EDGE_GUARD_PX = 24; // Never intercept left-edge swipe-to-go-back

// ─── 1. PullToRefresh ────────────────────────────────────────────────────────
interface PullToRefreshProps {
  onRefresh: () => Promise<void> | void;
  children: React.ReactNode;
  className?: string;
}

export function PullToRefresh({ onRefresh, children, className = '' }: PullToRefreshProps) {
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startYRef = useRef<number | null>(null);
  const startXRef = useRef<number>(0);
  const THRESHOLD = 64;

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (refreshing) return;
    const touch = e.touches[0];
    // Preserve OS swipe-to-go-back on left edge
    if (touch.clientX < EDGE_GUARD_PX) return;
    if (window.scrollY > 0) return;
    startYRef.current = touch.clientY;
    startXRef.current = touch.clientX;
  }, [refreshing]);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (startYRef.current === null || refreshing) return;
    const touch = e.touches[0];
    const dx = Math.abs(touch.clientX - startXRef.current);
    const dy = touch.clientY - startYRef.current;
    // Ignore horizontal drags so carousels & back swipe stay smooth
    if (dy <= 0 || dx > dy) {
      setPullDistance(0);
      return;
    }
    setPullDistance(Math.min(96, dy * 0.5));
  }, [refreshing]);

  const onTouchEnd = useCallback(async () => {
    if (startYRef.current === null) return;
    const dist = pullDistance;
    startYRef.current = null;
    if (dist >= THRESHOLD && !refreshing) {
      setRefreshing(true);
      setPullDistance(48);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
        setPullDistance(0);
      }
    } else {
      setPullDistance(0);
    }
  }, [pullDistance, refreshing, onRefresh]);

  const showIndicator = pullDistance > 8 || refreshing;

  return (
    <div
      className={className}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      style={{ touchAction: 'pan-y' }}
    >
      <div
        aria-live="polite"
        className="flex items-center justify-center overflow-hidden transition-[height,opacity] duration-200 md:hidden"
        style={{
          height: showIndicator ? Math.max(pullDistance, refreshing ? 44 : 0) : 0,
          opacity: showIndicator ? 1 : 0,
        }}
      >
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span
            className={`inline-block w-4 h-4 rounded-full border-2 border-border border-t-primary ${
              refreshing ? 'animate-spin' : ''
            }`}
            style={!refreshing ? { transform: `rotate(${pullDistance * 3}deg)` } : undefined}
          />
          <span>{refreshing ? 'Refreshing…' : pullDistance >= THRESHOLD ? 'Release to refresh' : 'Pull to refresh'}</span>
        </div>
      </div>
      {children}
    </div>
  );
}

// ─── 2. SwipeActionRow ───────────────────────────────────────────────────────
interface SwipeActionRowProps {
  onDelete: () => void;
  deleteLabel?: string;
  children: React.ReactNode;
  className?: string;
}

export function SwipeActionRow({
  onDelete,
  deleteLabel = 'Delete',
  children,
  className = '',
}: SwipeActionRowProps) {
  const [offsetX, setOffsetX] = useState(0);
  const startXRef = useRef<number | null>(null);
  const startYRef = useRef<number>(0);
  const REVEAL_WIDTH = 84;

  const onTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    // Never hijack OS swipe-to-go-back
    if (touch.clientX < EDGE_GUARD_PX) return;
    startXRef.current = touch.clientX;
    startYRef.current = touch.clientY;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (startXRef.current === null) return;
    const touch = e.touches[0];
    const dx = touch.clientX - startXRef.current;
    const dy = touch.clientY - startYRef.current;
    // Let vertical scroll win
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
      startXRef.current = null;
      return;
    }
    if (dx < 0) {
      setOffsetX(Math.max(-REVEAL_WIDTH, dx));
    } else if (offsetX < 0) {
      setOffsetX(Math.min(0, -REVEAL_WIDTH + dx));
    }
  };

  const onTouchEnd = () => {
    if (startXRef.current === null) return;
    startXRef.current = null;
    setOffsetX(offsetX <= -REVEAL_WIDTH / 2 ? -REVEAL_WIDTH : 0);
  };

  return (
    <div className={`relative overflow-hidden rounded-xl ${className}`}>
      {/* Revealed swipe action (mobile) */}
      <button
        type="button"
        onClick={() => {
          setOffsetX(0);
          onDelete();
        }}
        className="absolute inset-y-0 right-0 flex items-center justify-center bg-[#E05A47] text-white text-xs font-medium md:hidden"
        style={{ width: REVEAL_WIDTH }}
        aria-label={deleteLabel}
      >
        {deleteLabel}
      </button>

      {/* Foreground row */}
      <div
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className="relative transition-transform duration-200 ease-out md:transform-none"
        style={{ transform: `translateX(${offsetX}px)` }}
      >
        {children}
      </div>
    </div>
  );
}

// ─── 3. StickyKeyboardBar ────────────────────────────────────────────────────
interface StickyKeyboardBarProps {
  children: React.ReactNode;
  className?: string;
}

export function StickyKeyboardBar({ children, className = '' }: StickyKeyboardBarProps) {
  const [keyboardOffset, setKeyboardOffset] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;
    const vv = window.visualViewport;
    const update = () => {
      const offset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setKeyboardOffset(offset);
    };
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, []);

  return (
    <div
      className={`fixed inset-x-0 z-30 border-t border-border bg-card/95 backdrop-blur-md px-4 pt-3 md:static md:inset-auto md:border-0 md:bg-transparent md:backdrop-blur-none md:p-0 ${className}`}
      style={{
        bottom: keyboardOffset,
        paddingBottom: keyboardOffset > 0 ? 12 : 'max(12px, env(safe-area-inset-bottom))',
      }}
    >
      {children}
    </div>
  );
}

// ─── 4. useLongPress (hover -> press and hold on touch) ─────────────────────
export function useLongPress(onLongPress: () => void, ms = 450) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pressing, setPressing] = useState(false);

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setPressing(false);
  }, []);

  const handlers = {
    onTouchStart: () => {
      setPressing(true);
      timerRef.current = setTimeout(() => {
        setPressing(false);
        onLongPress();
      }, ms);
    },
    onTouchEnd: clear,
    onTouchMove: clear,
    onTouchCancel: clear,
  };

  return { handlers, pressing };
}

// ─── 5. EndlessScrollSentinel (page numbers -> endless scroll) ───────────────
interface EndlessScrollSentinelProps {
  hasMore: boolean;
  onLoadMore: () => void;
  loading?: boolean;
}

export function EndlessScrollSentinel({
  hasMore,
  onLoadMore,
  loading = false,
}: EndlessScrollSentinelProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !hasMore || loading) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) onLoadMore();
      },
      { rootMargin: '120px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loading, onLoadMore]);

  if (!hasMore) return null;

  return (
    <div ref={ref} className="flex items-center justify-center py-6 text-xs text-muted-foreground">
      <span className="inline-block w-4 h-4 rounded-full border-2 border-border border-t-primary animate-spin mr-2" />
      Loading more…
    </div>
  );
}
