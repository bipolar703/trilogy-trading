import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useTouchDevice } from '@/contexts/TouchDeviceContext';

// True only during the prerender capture visit itself (prerender.ts sets this
// before page JS runs). Used to suppress side effects that would corrupt the
// static snapshot (carousel advance, #lcp-bg fade-out) — NOT used for the
// first-paint render below, since that must stay viewport-independent (see
// heroBgUrl comment).
const IS_PRERENDERING =
  typeof window !== 'undefined' &&
  (window as unknown as Record<string, unknown>).__IS_PRERENDERING__ === true;

// Every variant (-768/-1200/full) must have no more pixels than ship-side's at
// the same tier, or that slide replaces it as a much later LCP (CLAUDE.md).
const SLIDES_ALL = [
  '/hero/ship-side.webp',
  '/hero/port.webp',
  '/hero/deal.webp',
  '/hero/warehouse.webp',
  '/hero/farm.webp',
  '/hero/mining.webp',
];

const SLIDES_MOBILE = SLIDES_ALL.slice(0, 3);
const DURATION = 5000;

type Quality = '768' | '1200' | 'full'

// Resolve the responsive image URL for use as a CSS background-image.
// CSS background-image does not support srcset, so we pick the correct
// variant based on a `quality` tier resolved from viewport width — see the
// `quality` state below for why this isn't computed inline from
// window.innerWidth at render time.
function heroBgUrl(src: string, quality: Quality): string {
  const base = src.replace('.webp', '')
  if (quality === 'full') return `url(${src})`
  if (quality === '1200') return `url(${base}-1200.webp)`
  return `url(${base}-768.webp)`
}

export default function TrilogyHeroVideo() {
  const prefersReduced = useReducedMotion() ?? false;
  const isTouch = useTouchDevice();
  const SLIDES = isTouch ? SLIDES_MOBILE : SLIDES_ALL;
  const [current, setCurrent] = useState(0);
  // Pre-render first two slides so port.webp is fetched on mount, not at 5 s.
  const [loaded, setLoaded] = useState<Set<number>>(new Set([0, 1]));
  // Always paint the small variant first — this must be viewport-independent
  // so a real client's first render matches the single fixed-viewport
  // prerender capture exactly (no hydration mismatch), then upgrade to the
  // viewport-appropriate variant right after mount.
  const [quality, setQuality] = useState<Quality>('768');
  useEffect(() => {
    // Skip during capture too — otherwise the snapshot bakes in whatever
    // quality tier the capture browser's own viewport happens to resolve to,
    // which then mismatches every real visitor's own first-render tier.
    if (IS_PRERENDERING) return;
    if (window.innerWidth > 1200) setQuality('full');
    else if (window.innerWidth > 768) setQuality('1200');
  }, []);

  // Fade the inline LCP placeholder (index.html #lcp-bg) once React has
  // painted its own copy. We keep opacity:0 (not display:none) to avoid
  // removing the element from layout, which would invalidate the early LCP
  // timestamp Chrome already recorded for the inline img.
  useEffect(() => {
    if (IS_PRERENDERING) return;
    const el = document.getElementById('lcp-bg') as HTMLElement | null;
    if (!el) return;
    el.style.transition = 'opacity 0.4s ease';
    el.style.opacity = '0';
    el.style.pointerEvents = 'none';
  }, []);

  useEffect(() => {
    if (prefersReduced || IS_PRERENDERING) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      setCurrent((c) => {
        const next = (c + 1) % SLIDES.length;
        setLoaded((prev) => {
          if (prev.has(next)) return prev;
          const updated = new Set(prev);
          updated.add(next);
          return updated;
        });
        return next;
      });
    }, DURATION);
    return () => clearInterval(timer);
  }, [prefersReduced, SLIDES.length]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-navy-950">
      <style>{`
        @keyframes kenBurns {
          from { transform: scale(1.0); }
          to   { transform: scale(1.12); }
        }
        .kb-slide {
          position: absolute;
          inset: 0;
          background-size: cover;
          background-position: center;
          animation: kenBurns ${DURATION}ms ease-in-out forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .kb-slide { animation: none !important; }
        }
      `}</style>

      {SLIDES.map((src, i) =>
        loaded.has(i) ? (
          <div
            key={src}
            className="kb-slide transition-opacity duration-1000"
            role="presentation"
            aria-hidden="true"
            style={{
              opacity: i === current ? 1 : 0,
              zIndex:  i === current ? 1 : 0,
              backgroundImage: heroBgUrl(src, quality),
            }}
          />
        ) : null
      )}
    </div>
  );
}
