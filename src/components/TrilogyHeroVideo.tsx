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

// Returns srcset string for a hero image path, e.g. /hero/ship-side.webp
function heroSrcset(src: string): string {
  const base = src.replace('.webp', '')
  return `${base}-768.webp 768w, ${base}-1200.webp 1200w, ${src} 1920w`
}

const SIZES = '(max-width: 768px) 768px, (max-width: 1200px) 1200px, 1920px'

export default function TrilogyHeroVideo() {
  const prefersReduced = useReducedMotion() ?? false;
  const isTouch = useTouchDevice();
  const SLIDES = isTouch ? SLIDES_MOBILE : SLIDES_ALL;
  const [current, setCurrent] = useState(0);
  // Pre-render the first two slides so the browser can fetch port.webp immediately
  // on mount rather than waiting for the 5 s timer. This prevents slide 1 from
  // becoming a late LCP candidate 15 s into the page load.
  const [loaded, setLoaded]   = useState<Set<number>>(new Set([0, 1]));

  // Fade out the inline LCP placeholder from index.html once the React slideshow
  // has mounted. display:none is intentionally avoided — removing the element from
  // layout invalidates the LCP entry the browser already recorded for it, causing
  // Chrome to re-evaluate and pick the React <img> as the new LCP candidate (~6s).
  // Keeping the element visible-but-transparent preserves the early LCP timestamp.
  useEffect(() => {
    const el = document.getElementById('lcp-bg') as HTMLElement | null;
    if (!el) return;
    el.style.transition = 'opacity 0.4s ease';
    el.style.opacity = '0';
    el.style.pointerEvents = 'none';
  }, []);

  useEffect(() => {
    if (prefersReduced) return
    const timer = setInterval(() => {
      if (document.hidden) return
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
          animation: kenBurns ${DURATION}ms ease-in-out forwards;
        }
        .kb-slide img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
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
            style={{
              opacity: i === current ? 1 : 0,
              zIndex:  i === current ? 1 : 0,
            }}
          >
            <img
              src={src}
              srcSet={heroSrcset(src)}
              sizes={SIZES}
              alt=""
              aria-hidden="true"
              width={1920}
              height={1080}
              fetchPriority={i <= 1 ? 'high' : 'low'}
              loading={i <= 1 ? 'eager' : 'lazy'}
              decoding={i === 0 ? 'sync' : 'async'}
            />
          </div>
        ) : null
      )}
    </div>
  );
}
