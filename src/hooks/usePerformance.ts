import { useEffect, useRef, useState } from 'react';

interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  heapUsedMB: number;
  heapTotalMB: number;
}

const SAMPLE_SIZE = 60;

export function usePerformance(): PerformanceMetrics {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({ fps: 60, frameTime: 16.7, heapUsedMB: 0, heapTotalMB: 0 });
  const rafRef = useRef<number | null>(null);
  const samples = useRef<Float64Array>(new Float64Array(SAMPLE_SIZE));
  const head = useRef(0);
  const count = useRef(0);
  const lastUpdateRef = useRef<number>(performance.now());

  useEffect(() => {
    const tick = (now: number) => {
      samples.current[head.current] = now;
      head.current = (head.current + 1) % SAMPLE_SIZE;
      if (count.current < SAMPLE_SIZE) count.current++;

      if (now - lastUpdateRef.current >= 1000 && count.current >= 2) {
        const n = count.current;
        const oldest = samples.current[(head.current - n + SAMPLE_SIZE) % SAMPLE_SIZE];
        const newest = samples.current[(head.current - 1 + SAMPLE_SIZE) % SAMPLE_SIZE];
        const elapsed = newest - oldest;
        const fps = Math.round(((n - 1) / elapsed) * 1000);
        const frameTime = elapsed / (n - 1);
        const mem = (performance as { memory?: { usedJSHeapSize: number; totalJSHeapSize: number } }).memory;
        setMetrics({
          fps: Math.min(fps, 120),
          frameTime: Math.round(frameTime * 10) / 10,
          heapUsedMB: mem ? Math.round(mem.usedJSHeapSize / 1_048_576) : 0,
          heapTotalMB: mem ? Math.round(mem.totalJSHeapSize / 1_048_576) : 0,
        });
        lastUpdateRef.current = now;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return metrics;
}
