'use client';

import { useEffect, useRef } from 'react';
import s from './HorizonThread.module.css';

/**
 * The horizon thread: one champagne hairline that waits at the foot of the
 * viewport and rides up with the next chapter's top edge, so each chapter
 * seems to be pulled in on the same line. When the chapter edge has risen
 * into the frame the thread fades and the chapter's own rule takes over.
 * Desktop with motion only; decorative (aria-hidden), no work at rest.
 */
export function HorizonThread() {
  const line = useRef<HTMLDivElement>(null);
  const glint = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
    const el = line.current;
    const dot = glint.current;
    if (!mq.matches || !el || !dot) return;
    let raf = 0;
    let anchors: HTMLElement[] = [];
    const collect = () => { anchors = Array.from(document.querySelectorAll<HTMLElement>('main > section[id]')); };

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const rest = vh * 0.94;
      let y = rest;
      for (const a of anchors) {
        const top = a.getBoundingClientRect().top;
        if (top > 2) { y = Math.min(top, rest); break; }
      }
      const docked = Math.min(1, Math.max(0, (rest - y) / (vh * 0.22)));
      const max = document.documentElement.scrollHeight - vh;
      const p = max > 0 ? window.scrollY / max : 0;
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      el.style.opacity = (0.7 * (1 - docked)).toFixed(3);
      dot.style.left = `${(p * 100).toFixed(2)}%`;
    };
    const request = () => { if (!raf) raf = requestAnimationFrame(update); };

    collect();
    update();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    const late = window.setTimeout(() => { collect(); request(); }, 1500);
    return () => {
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      window.clearTimeout(late);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={line} className={s.thread} aria-hidden="true">
      <span ref={glint} className={s.glint} />
    </div>
  );
}
