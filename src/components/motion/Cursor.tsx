'use client';

import { useRef } from 'react';
import { gsap, MQ, useGSAP } from '@/lib/gsap';
import s from './Cursor.module.css';

/**
 * Cinematic cursor for fine pointers only: a lagging ring and a precise dot.
 * It grows over interactive elements and shows a label over elements marked
 * `data-cursor="View"` (etc.). Elements with `data-magnetic` lean toward the
 * pointer. The native cursor stays available on form fields. Purely
 * decorative: aria-hidden, never required to operate anything.
 */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.finePointer, () => {
      const html = document.documentElement;
      html.classList.add('has-cursor');
      const rx = gsap.quickTo(ring.current, 'x', { duration: 0.55, ease: 'power3' });
      const ry = gsap.quickTo(ring.current, 'y', { duration: 0.55, ease: 'power3' });
      const dx = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'aether-snap' });
      const dy = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3' });
      let shown = false;

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        if (!shown) {
          shown = true;
          gsap.set([ring.current, dot.current], { x: e.clientX, y: e.clientY });
          gsap.to([ring.current, dot.current], { autoAlpha: 1, duration: 0.3 });
        }
        rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY);
      };
      const onLeaveWindow = () => { shown = false; gsap.to([ring.current, dot.current], { autoAlpha: 0, duration: 0.3 }); };

      let current: Element | null = null;
      const onOver = (e: PointerEvent) => {
        const target = (e.target as Element | null)?.closest('[data-cursor], a, button, [role="radio"], label, select');
        if ((target ?? null) === current) return;
        current = target ?? null;
        const text = target?.getAttribute('data-cursor');
        if (label.current) label.current.textContent = text ?? '';
        ring.current?.setAttribute('data-state', text ? 'label' : target ? 'link' : 'idle');
      };

      // Magnetic elements.
      const magnets = gsap.utils.toArray<HTMLElement>('[data-magnetic]');
      const cleanups = magnets.map((el) => {
        const mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
        const my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          mx((e.clientX - (r.left + r.width / 2)) * 0.28);
          my((e.clientY - (r.top + r.height / 2)) * 0.36);
        };
        const leave = () => { gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)' }); };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerleave', leave);
        return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); gsap.set(el, { x: 0, y: 0 }); };
      });

      const onDown = () => ring.current?.setAttribute('data-pressed', '1');
      const onUp = () => ring.current?.removeAttribute('data-pressed');
      window.addEventListener('pointerdown', onDown);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerover', onOver, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeaveWindow);
      return () => {
        html.classList.remove('has-cursor');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointerup', onUp);
        document.removeEventListener('pointerover', onOver);
        document.documentElement.removeEventListener('pointerleave', onLeaveWindow);
        cleanups.forEach((c) => c());
      };
    });
    return () => mm.revert();
  });

  return (
    <div className={s.layer} aria-hidden="true">
      <div ref={ring} className={s.ring} data-state="idle">
        <span ref={label} className={s.label} />
      </div>
      <div ref={dot} className={s.dot} />
    </div>
  );
}
