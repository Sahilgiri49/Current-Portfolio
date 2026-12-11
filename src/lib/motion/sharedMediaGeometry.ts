export interface AnchorBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface SharedMediaFrame {
  x: number;
  y: number;
  scale: number;
  width: number;
  height: number;
}

export interface SharedMediaOptions {
  /** Enables subtle curved arc and gentle scale breath during horizontal travel on desktop. */
  curvedTrajectory?: boolean;
  /** Maximum mid-flight vertical arc lift in px when curvedTrajectory is true. */
  arcLiftPx?: number;
  /** Maximum mid-flight subtle scale dip (0..0.1) when curvedTrajectory is true. */
  midScaleDip?: number;
}

/**
 * Measures an anchor element's coordinates relative to a shared ancestor.
 * Because both rects are in viewport coordinates, subtracting parentRect
 * yields scroll-invariant document offsets inside the shared parent.
 */
export function measureRelativeBox(
  elementRect: Pick<DOMRectReadOnly, 'left' | 'top' | 'width' | 'height'>,
  parentRect: Pick<DOMRectReadOnly, 'left' | 'top'>
): AnchorBox {
  return {
    left: elementRect.left - parentRect.left,
    top: elementRect.top - parentRect.top,
    width: Math.max(0, elementRect.width),
    height: Math.max(0, elementRect.height),
  };
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function easeInOutSine(t: number): number {
  return 0.5 - 0.5 * Math.cos(Math.PI * t);
}

/**
 * Computes the exact GPU-composited geometry frame (translate3d x/y + uniform scale)
 * for a single persistent media element traveling between a Hero source anchor and
 * an About destination anchor.
 *
 * Guarantees:
 * - At progress = 0: matches `source` exactly (`x = source.left, y = source.top, scale = 1`).
 * - At progress = 1: settles onto `target` exactly (`x = target.left, y = target.top, scale = target.width / source.width`).
 * - Preserves uniform aspect ratio (never stretches or distorts video frames).
 * - Smoothly reversible when scrolling upward.
 */
export function computeSharedMediaFrame(
  source: AnchorBox,
  target: AnchorBox,
  rawProgress: number,
  options: SharedMediaOptions = {}
): SharedMediaFrame {
  const p = clamp01(rawProgress);
  const { curvedTrajectory = true, arcLiftPx = 22, midScaleDip = 0.035 } = options;

  const baseWidth = source.width > 0 ? source.width : 1;
  const baseHeight = source.height > 0 ? source.height : 1;
  const targetScale = target.width > 0 && source.width > 0 ? target.width / source.width : 1;

  const eased = easeInOutSine(p);
  const arcBell = Math.sin(Math.PI * p); // 0 at p=0 and p=1, peaks at 1 when p=0.5

  // Smooth horizontal glide from Hero (right) to About (left)
  const x = source.left + (target.left - source.left) * eased;

  // Vertical travel stays coupled to scroll with a subtle upward buoyancy curve mid-flight
  const lift = curvedTrajectory ? -arcBell * arcLiftPx : 0;
  const y = source.top + (target.top - source.top) * p + lift;

  // Smooth uniform scale transition with subtle mid-flight depth breath
  const baseScale = 1 + (targetScale - 1) * eased;
  const scaleDip = curvedTrajectory ? -arcBell * midScaleDip * Math.min(1, baseScale) : 0;
  const scale = Math.max(0.25, baseScale + scaleDip);

  // When a subtle mid-flight scale dip occurs, keep the visual center aligned along the arc
  const dipCompX = curvedTrajectory ? ((baseScale - scale) * baseWidth) / 2 : 0;
  const dipCompY = curvedTrajectory ? ((baseScale - scale) * baseHeight) / 2 : 0;

  return {
    x: x + dipCompX,
    y: y + dipCompY,
    scale,
    width: baseWidth,
    height: baseHeight,
  };
}
