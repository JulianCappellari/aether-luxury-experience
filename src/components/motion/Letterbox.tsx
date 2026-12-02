'use client';

import { useRef } from 'react';
import { gsap, MQ, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { play } from '@/lib/sound';
import s from './Letterbox.module.css';

/**
 * Cinema bars for pinned scenes. Any element marked `data-scene` closes the
 * frame while it is on screen and opens again when the scene ends. The bars
 * are thin (4.5 vh) so no control or caption is ever covered; keyboard focus
 * inside a scene opens them. Desktop with motion only.
 */
export function Letterbox() {
  const top = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.desktopMotion, () => {
      const bars = [top.current, bottom.current];
      let active = 0;
      let focusOpen = false;
      let shown = false;
      const apply = () => {
        const want = active > 0 && !focusOpen;
        if (want !== shown) { shown = want; if (want) play('whoosh'); }
        gsap.to(bars, { scaleY: active > 0 && !focusOpen ? 1 : 0, duration: 0.7, ease: 'aether-camera', overwrite: 'auto' });
      };
      const triggers = gsap.utils.toArray<HTMLElement>('[data-scene]').map((el) =>
        ScrollTrigger.create({
          trigger: el, start: 'top 55%', end: 'bottom 45%',
          onToggle: (self) => { active += self.isActive ? 1 : -1; apply(); },
        }),
      );
      const onFocusIn = (e: FocusEvent) => {
        const t = e.target as Element | null;
        focusOpen = !!t?.closest('[data-scene]') && t.matches(':focus-visible');
        apply();
      };
      const onFocusOut = () => { focusOpen = false; apply(); };
      document.addEventListener('focusin', onFocusIn);
      document.addEventListener('focusout', onFocusOut);
      return () => {
        document.removeEventListener('focusin', onFocusIn);
        document.removeEventListener('focusout', onFocusOut);
        triggers.forEach((t) => t.kill());
        gsap.set(bars, { scaleY: 0 });
      };
    });
    return () => mm.revert();
  });

  return (
    <div className={s.layer} aria-hidden="true">
      <div ref={top} className={`${s.bar} ${s.top}`} />
      <div ref={bottom} className={`${s.bar} ${s.bottom}`} />
    </div>
  );
}
