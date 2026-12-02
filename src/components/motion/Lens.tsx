'use client';

import { useEffect, useRef } from 'react';
import s from './Lens.module.css';

/**
 * Mounts the shared WebGL "Lens" (src/gl/lens) for `<img data-lens>` photos.
 * Desktop, fine pointer, motion allowed, WebGL available; otherwise nothing
 * is created and every photograph stays a plain DOM image.
 */
export function Lens() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const el = canvas.current;
    if (!mq.matches || !el) return;
    let disposed = false;
    let stage: { dispose: () => void } | null = null;

    (async () => {
      const { webglAvailable, glAllowed } = await import('@/gl/common');
      if (disposed || !webglAvailable() || !glAllowed('lens')) return;
      const { LensStage } = await import('@/gl/lens/LensStage');
      if (disposed) return;
      const lens = new LensStage(el);
      stage = lens;
      document.querySelectorAll<HTMLImageElement>('img[data-lens]').forEach((img) => lens.observe(img));
    })();

    return () => { disposed = true; stage?.dispose(); };
  }, []);

  return <canvas ref={canvas} className={s.canvas} aria-hidden="true" />;
}
