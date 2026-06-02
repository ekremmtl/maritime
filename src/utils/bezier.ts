import type { LngLat } from '@/types/vessel';

export function smoothRoute(points: LngLat[], segments: number = 8): LngLat[] {
  if (points.length < 2) return [...points];
  if (points.length === 2) {
    return linearSubdivide(points[0], points[1], segments);
  }

  const result: LngLat[] = [];

  const padded: LngLat[] = [
    reflect(points[1], points[0]),
    ...points,
    reflect(points[points.length - 2], points[points.length - 1]),
  ];

  for (let i = 1; i < padded.length - 2; i++) {
    const p0 = padded[i - 1];
    const p1 = padded[i];
    const p2 = padded[i + 1];
    const p3 = padded[i + 2];

    for (let j = 0; j < segments; j++) {
      const t = j / segments;
      result.push(catmullRom(p0, p1, p2, p3, t));
    }
  }

  result.push(points[points.length - 1]);

  return result;
}

function reflect(a: LngLat, b: LngLat): LngLat {
  return [2 * b[0] - a[0], 2 * b[1] - a[1]];
}

function catmullRom(p0: LngLat, p1: LngLat, p2: LngLat, p3: LngLat, t: number): LngLat {
  const t2 = t * t;
  const t3 = t2 * t;
  return [
    0.5 *
      (2 * p1[0] +
        (-p0[0] + p2[0]) * t +
        (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
        (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 *
      (2 * p1[1] +
        (-p0[1] + p2[1]) * t +
        (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
        (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
  ];
}

function linearSubdivide(a: LngLat, b: LngLat, n: number): LngLat[] {
  const result: LngLat[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    result.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return result;
}
