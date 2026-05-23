export const heatColor = (heat: number, max: number): string => {
  if (max <= 0) return '#3b82f6'
  const t = Math.max(0, Math.min(1, heat / max))
  const r = Math.round(59 + (239 - 59) * t)
  const g = Math.round(130 + (68 - 130) * t)
  const b = Math.round(246 + (68 - 246) * t)
  return `rgb(${r}, ${g}, ${b})`
}

export const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export const lerp3 = (
  a: { x: number; y: number; z: number },
  b: { x: number; y: number; z: number },
  t: number,
) => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  z: lerp(a.z, b.z, t),
})
