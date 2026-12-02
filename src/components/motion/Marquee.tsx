'use client';

import { useRef } from 'react';
import { gsap, MQ, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { onVelocity } from '@/lib/scroll';
import s from './Marquee.module.css';

/**
 * Interlude band between chapters. Drifts continuously while on screen;
 * scroll velocity (from Lenis) speeds it up, reverses it with the scroll
 * direction and leans the type. Decorative: aria-hidden, paused off-screen,
 * static under reduced motion.
 */
export function Marquee({ items, tone = 'dark', reverse = false }: { items: string[]; tone?: 'dark' | 'paper'; reverse?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const loop = gsap.fromTo(track.current, { xPercent: 0 }, {
        xPercent: -50, duration: 38, ease: 'none', repeat: -1, paused: true, reversed: reverse,
      });
      const skew = gsap.quickTo(track.current, 'skewX', { duration: 0.6, ease: 'power3' });
      const st = ScrollTrigger.create({
        trigger: root.current, start: 'top bottom', end: 'bottom top',
        onToggle: (self) => { loop.paused(!self.isActive); },
      });
      let settle: gsap.core.Tween | null = null;
      const off = onVelocity((v) => {
        if (!st.isActive) return;
        skew(gsap.utils.clamp(-9, 9, -v * 0.6));
        if (v === 0) return;
        loop.timeScale(1 + Math.min(8, Math.abs(v) * 0.35));
        // Follow the scroll direction (scrolling up runs the band backwards).
        loop.reversed(reverse ? v > 0 : v < 0);
        settle?.kill();
        settle = gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.15, ease: 'power2.out' });
      });
      return () => { off(); st.kill(); loop.kill(); };
    });
    return () => mm.revert();
  });

  const row = (
    <span className={s.row}>
      {items.map((t, i) => (
        <span key={i} className={i % 2 ? s.outline : s.fill}>{t}<span className={s.sep}>—</span></span>
      ))}
    </span>
  );

  return (
    <div ref={root} className={`${s.band} ${tone === 'paper' ? s.paper : ''}`} aria-hidden="true">
      <div ref={track} className={s.track}>{row}{row}</div>
    </div>
  );
}
