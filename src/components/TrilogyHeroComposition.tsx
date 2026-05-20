import React from 'react'
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Sequence,
  Img,
} from 'remotion'

// ── Constants ─────────────────────────────────────────────────
const DARK = '#04080f'

// ── Helpers ──────────────────────────────────────────────────
const cl = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v))

// ── Ken Burns image background ────────────────────────────────
interface BgProps {
  src: string
  frame: number
  totalFrames: number
  zoomDir?: 'in' | 'out'
  panX?: number
  panY?: number
}
const KenBurnsBg: React.FC<BgProps> = ({
  src, frame, totalFrames,
  zoomDir = 'in', panX = 0, panY = 0,
}) => {
  const t = cl(frame / totalFrames)
  const scale = zoomDir === 'in'
    ? interpolate(t, [0, 1], [1.0, 1.12])
    : interpolate(t, [0, 1], [1.12, 1.0])
  const tx = interpolate(t, [0, 1], [0, panX])
  const ty = interpolate(t, [0, 1], [0, panY])

  return (
    <AbsoluteFill>
      <Img
        src={src}
        style={{
          width: '100%', height: '100%', objectFit: 'cover',
          transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
          transformOrigin: 'center',
        }}
      />
      {/* Dark overlay — enough for text readability on top */}
      <AbsoluteFill style={{
        background: `linear-gradient(180deg,
          rgba(4,8,15,0.65) 0%,
          rgba(4,8,15,0.45) 45%,
          rgba(4,8,15,0.65) 100%)`,
      }} />
      {/* Side vignette */}
      <AbsoluteFill style={{
        background: `linear-gradient(90deg,
          rgba(4,8,15,0.45) 0%, transparent 25%,
          transparent 75%, rgba(4,8,15,0.45) 100%)`,
      }} />
    </AbsoluteFill>
  )
}

// ── 8 Scene slides ────────────────────────────────────────────
const SCENES = [
  { src: '/hero/port.webp',         zoomDir: 'in'  as const, panX: -20, panY:   0 },
  { src: '/hero/globe.webp',        zoomDir: 'out' as const, panX:  15, panY:   0 },
  { src: '/hero/ship-front.webp',   zoomDir: 'in'  as const, panX:   0, panY: -15 },
  { src: '/hero/warehouse.webp',    zoomDir: 'in'  as const, panX:  20, panY:   0 },
  { src: '/hero/sulphur.webp',      zoomDir: 'out' as const, panX: -10, panY:   0 },
  { src: '/hero/farm.webp',         zoomDir: 'in'  as const, panX:   0, panY:  10 },
  { src: '/hero/mining.webp',       zoomDir: 'out' as const, panX:  20, panY:   0 },
  { src: '/hero/construction.webp', zoomDir: 'in'  as const, panX: -15, panY: -10 },
]

const STEP = 75   // each scene starts 75 frames after the previous
const DUR  = 90   // each scene lasts 90 frames

// Individual slide — just the Ken Burns background, no text
const Slide: React.FC<{ sceneIdx: number }> = ({ sceneIdx }) => {
  const frame = useCurrentFrame()
  const s = SCENES[sceneIdx]
  return (
    <KenBurnsBg
      src={s.src}
      frame={frame}
      totalFrames={DUR}
      zoomDir={s.zoomDir}
      panX={s.panX}
      panY={s.panY}
    />
  )
}

// ── Root — 540 frames @ 30 fps = 18 s ────────────────────────
export const TrilogyHeroComposition: React.FC = () => {
  const frame = useCurrentFrame()

  // Smooth cross-fade envelope: 15-frame fade-in/out at overlap edges
  const sop = (start: number, dur: number) =>
    cl(interpolate(
      frame,
      [start, start + 15, start + dur - 15, start + dur],
      [0, 1, 1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
    ))

  return (
    <AbsoluteFill style={{ backgroundColor: DARK }}>
      {SCENES.map((_, i) => (
        <div key={i} style={{ position: 'absolute', inset: 0, opacity: sop(STEP * i, DUR) }}>
          <Sequence from={STEP * i} durationInFrames={DUR}>
            <Slide sceneIdx={i} />
          </Sequence>
        </div>
      ))}
    </AbsoluteFill>
  )
}
