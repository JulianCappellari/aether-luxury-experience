'use client';

import { useRef, useState } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import { lockScroll } from '@/lib/scroll';
import s from './Preloader.module.css';

export const PRELOADER_EXIT = 'aether:preloader-exit';

declare global {
  interface Window { __aetherPreloaded?: boolean }
}

/** A single line (the slab edge) and the silhouette it becomes. */
const LINE = 'M66 118H834V122H66Z';
const SILHOUETTE = 'M66 61H834V72H810V166H90V72H66Z';
const MIN_MS = 600;
/** Tiny stills (7-23 KB each) that settle onto the slab line while the page loads. */
const DECK = ['suite', 'living', 'kitchen', 'pool'];
const MAX_MS = 4200;

/**
 * Opening title card. Progress is real: web fonts plus the hero photograph
 * actually chosen by <picture>. The slab line morphs into the residence's
 * silhouette (MorphSVG), then the card splits along that line — the same
 * slit the hero photograph opens from. Hidden without JS and with reduced
 * motion (CSS only shows it under html.motion); a CSS failsafe removes it.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    () => {
      // Desktop only: on phones the hero itself is the first paint.
      if (!document.documentElement.classList.contains('motion') || window.innerWidth < 1024) {
        window.__aetherPreloaded = true;
        setGone(true);
        return;
      }
      const q = gsap.utils.selector(root);
      const counter = { value: 0 };
      const started = performance.now();
      lockScroll(true);
      document.documentElement.classList.add('is-loading');

      const render = () => {
        const el = q(`.${s.count}`)[0];
        if (el) el.textContent = String(Math.round(counter.value)).padStart(3, '0');
      };

      const intro = gsap.timeline();
      intro
        .fromTo(q(`.${s.shape}`), { drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: 0.8, ease: 'power2.inOut' })
        .fromTo(q(`.${s.meta}`), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out' }, 0.2)
        .fromTo(q(`.${s.deck} img`), { yPercent: 130, autoAlpha: 0, rotate: (i: number) => [-5, 4, -3, 6][i] ?? 0 }, { yPercent: 0, autoAlpha: 1, rotate: 0, duration: 0.8, stagger: 0.1, ease: 'aether' }, 0.45);

      const hero = document.querySelector<HTMLImageElement>('#arrival img');
      const tasks: Promise<unknown>[] = [
        document.fonts ? document.fonts.ready : Promise.resolve(),
        hero ? hero.decode().catch(() => undefined) : Promise.resolve(),
      ];
      let done = 0;
      const advance = () => {
        done += 1;
        gsap.to(counter, { value: (done / tasks.length) * 100, duration: 0.7, ease: 'power2.out', onUpdate: render });
      };
      tasks.forEach((t) => t.then(advance));

      let exited = false;
      const exit = () => {
        if (exited) return;
        exited = true;
        gsap.killTweensOf(counter);
        const out = gsap.timeline({
          onComplete: () => {
            lockScroll(false);
            document.documentElement.classList.remove('is-loading');
            setGone(true);
          },
        });
        out
          .to(counter, { value: 100, duration: 0.3, ease: 'power1.out', onUpdate: render })
          .to(q(`.${s.shape}`), { morphSVG: SILHOUETTE, duration: 0.7, ease: 'expo.inOut' }, 0.1)
          .to(q(`.${s.shape}`), { morphSVG: LINE, duration: 0.4, ease: 'expo.in' }, 0.9)
          .to(q(`.${s.meta}`), { autoAlpha: 0, duration: 0.25 }, 0.9)
          .to(q(`.${s.deck} img`), { yPercent: -70, autoAlpha: 0, filter: 'blur(6px)', duration: 0.55, stagger: 0.05, ease: 'power2.in' }, 0.55)
          .add(() => {
            window.__aetherPreloaded = true;
            window.dispatchEvent(new Event(PRELOADER_EXIT));
          }, 1.15)
          .to(q(`.${s.top}`), { yPercent: -100, duration: 1.05, ease: 'expo.inOut' }, 1.17)
          .to(q(`.${s.bottom}`), { yPercent: 100, duration: 1.05, ease: 'expo.inOut' }, 1.17)
          .to(q(`.${s.mark}`), { autoAlpha: 0, duration: 0.2 }, 1.17);
      };

      Promise.all(tasks).then(() => {
        const wait = Math.max(0, MIN_MS - (performance.now() - started));
        gsap.delayedCall(wait / 1000, exit);
      });
      gsap.delayedCall(MAX_MS / 1000, exit);

      return () => {
        lockScroll(false);
        document.documentElement.classList.remove('is-loading');
      };
    },
    { scope: root },
  );

  if (gone) return null;

  return (
    <div ref={root} className={s.preloader} aria-hidden="true" data-preloader>
      <div className={`${s.half} ${s.top}`} />
      <div className={`${s.half} ${s.bottom}`} />
      <div className={s.deck}>
        {DECK.map((id) => (
          // eslint-disable-next-line @next/next/no-img-element -- decorative 7-23 KB static still
          <img key={id} src={`/assets/aether/diagrams/thumbs/${id}.webp`} alt="" width={160} height={107} loading="lazy" decoding="async" />
        ))}
      </div>
      <div className={s.mark}>
        <svg className={s.svg} viewBox="0 0 900 240" preserveAspectRatio="xMidYMid meet">
          <path className={s.shape} d={LINE} />
        </svg>
      </div>
      <p className={`label ${s.meta} ${s.brand}`}>AETHER — Vesper Lake Residence</p>
      <p className={`${s.meta} ${s.counter}`}>
        <span className={s.count}>000</span>
        <span className="label">Bringing in the light</span>
      </p>
    </div>
  );
}
