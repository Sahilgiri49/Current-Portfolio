export const clamp = (v: number, a: number, b: number): number =>
  v < a ? a : v > b ? b : v;

const easeOut = (t: number): number => 1 - Math.pow(1 - t, 3);

export type Pose = {
  y: number;
  scale: number;
  rx: number;
  rz: number;
  shade: number;
  opacity: number;
};

/**
 * Computes where card `i` sits when scroll progress is `p` (0 = first card, n-1 = last).
 * A card slides up tilted and turned, lands flat, then tips back and shrinks
 * as later cards stack on top of it. `y` is a percentage of the card's own height.
 */
export function pose(p: number, i: number, reduced: boolean): Pose {
  const enter = i === 0 ? 1 : clamp(p - (i - 1), 0, 1);
  const depth = clamp(p - i, 0, 3);
  if (reduced) {
    return {
      y: 0,
      scale: 1,
      rx: 0,
      rz: 0,
      shade: Math.min(depth, 1) * 0.5,
      opacity: enter >= 1 ? 1 : enter,
    };
  }
  const e = easeOut(enter);
  return {
    y: (1 - e) * 130 - depth * 3.2,
    scale: (1 - depth * 0.07) * (0.9 + 0.1 * e),
    rx: (1 - e) * 22 - depth * 9,
    rz: (1 - e) * (i % 2 ? 5 : -5) + 0,
    shade: Math.min(depth, 2) * 0.34,
    opacity: depth > 2.6 ? clamp((3 - depth) / 0.4, 0, 1) : 1,
  };
}

export const toTransform = (q: Pose): string =>
  `translate3d(0,${q.y.toFixed(3)}%,0) perspective(1400px) rotateX(${q.rx.toFixed(
    3
  )}deg) rotateZ(${q.rz.toFixed(3)}deg) scale(${q.scale.toFixed(4)})`;

export const pad2 = (n: number): string => (n < 10 ? '0' : '') + n;
