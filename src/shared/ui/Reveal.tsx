'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/utils';

// Avoids React's useLayoutEffect warning during SSR while still running before paint on the client.
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

type RevealState = 'idle' | 'hidden' | 'shown';

// One shared observer for every Reveal instance (the Shows archive can render 100+ cards).
const revealCallbacks = new WeakMap<Element, () => void>();
let sharedObserver: IntersectionObserver | null = null;

function getSharedObserver(): IntersectionObserver {
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const callback = revealCallbacks.get(entry.target);
          if (!callback) continue;
          revealCallbacks.delete(entry.target);
          sharedObserver?.unobserve(entry.target);
          callback();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );
  }
  return sharedObserver;
}

/**
 * Scroll-reveal wrapper (once-only) with progressive enhancement:
 * - SSR/no-JS: renders fully visible (`idle`), so SEO and first paint are never blocked.
 * - Reduced motion: never hides anything; content stays static.
 * - Client: only elements that start below the fold are hidden (in a layout effect, before
 *   paint) and then revealed when they intersect the viewport. Elements already in view on
 *   mount stay visible, so there is no flash or fake re-animation above the fold.
 */
export default function Reveal({
  children,
  className,
  delay = 0,
  y = 18,
}: {
  children: ReactNode;
  className?: string;
  /** Stagger delay in ms, applied when the element reveals. */
  delay?: number;
  /** Initial vertical offset in px. */
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<RevealState>('idle');

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    // Already entering/passed the reveal line? Leave it visible.
    if (el.getBoundingClientRect().top < viewportHeight * 0.92) return;

    setState('hidden');
    const observer = getSharedObserver();
    revealCallbacks.set(el, () => setState('shown'));
    observer.observe(el);

    return () => {
      revealCallbacks.delete(el);
      observer.unobserve(el);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-reveal={state === 'idle' ? undefined : state}
      className={cn('atv-reveal-item', className)}
      style={
        {
          '--reveal-delay': `${Math.max(0, delay)}ms`,
          '--reveal-y': `${y}px`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
