import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useTouchDevice } from '@/hooks/useTouchDevice';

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

// Resolve the responsive image URL for use as a CSS background-image.
// CSS background-image does not support srcset, so we pick the correct
// variant client-side based on viewport width. The first two slides are
// already in the browser's preload cache (from index.html link[rel=preload])
// so the URL lookup is instant regardless of which variant we pick.
//
// Using background-image (not <img>) is intentional: Chrome's LCP algorithm
// only tracks <img>, <video poster>, SVG, and text as LCP candidates.
// If we used <img> here, Chrome would register a new full-viewport LCP
// candidate at React mount time (~5 s on throttled mobile), overriding the
// early LCP recorded from the inline #lcp-bg img in index.html.
function heroBgUrl(src: string): string {
  const base = src.replace('.webp', '')
  if (typeof window !== 'undefined') {
    if (window.innerWidth > 1200) return `url(${src})`
    if (window.innerWidth > 768)  return `url(${base}-1200.webp)`
  }
  return `url(${base}-768.webp)`
}

export default function TrilogyHeroVideo() {
  const prefersReduced = useReducedMotion() ?? false;
  const isTouch = useTouchDevice();
  const SLIDES = isTouch ? SLIDES_MOBILE : SLIDES_ALL;
  const [current, setCurrent] = useState(0);
  // Pre-render first two slides so port.webp is fetched on mount, not at 5 s.
  const [loaded, setLoaded] = useState<Set<number>>(new Set([0, 1]));

  // Fade the inline LCP placeholder (index.html #lcp-bg) once React has
  // painted its own copy. We keep opacity:0 (not display:none) to avoid
  // removing the element from layout, which would invalidate the early LCP
  // timestamp Chrome already recorded for the inline img.
  useEffect(() => {
    const el = document.getElementById('lcp-bg') as HTMLElement | null;
    if (!el) return;
    el.style.transition = 'opacity 0.4s ease';
    el.style.opacity = '0';
    el.style.pointerEvents = 'none';
  }, []);

  useEffect(() => {
    if (prefersReduced) return;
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
  }, [prefersReduced]);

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
              backgroundImage: heroBgUrl(src),
            }}
          />
        ) : null
      )}
    </div>
  );
}
