'use client';

import { useRef } from 'react';
import { photos, type PhotoAsset } from '@/content/assets';
import { gsap, MQ, useGSAP } from '@/lib/gsap';
import s from './Filmstrip.module.css';

interface Still { asset: PhotoAsset; time: string; place: string }

const top: Still[] = [
  { asset: photos.L01, time: '06:40', place: 'First light' },
  { asset: photos.I02, time: '08:15', place: 'Kitchen' },
  { asset: photos.A02, time: '11:30', place: 'Terrace' },
  { asset: photos.M03, time: '13:30', place: 'Infinity edge' },
  { asset: photos.H01, time: '18:20', place: 'Golden hour' },
];
const bottom: Still[] = [
  { asset: photos.I03, time: '19:05', place: 'West suite' },
  { asset: photos.L03, time: '20:50', place: 'Blue hour' },
  { asset: photos.M02, time: '21:10', place: 'Walnut' },
  { asset: photos.I01, time: '22:00', place: 'Living' },
  { asset: photos.L04, time: '23:00', place: 'Night' },
];

/**
 * Interlude: "A day at Vesper Lake". Two strips of stills travel in opposite
 * directions with the scroll (scrubbed, so the reader drives the clock), each
 * still drifting inside its frame. Purely decorative — every photograph is
 * shown with its alt text in the chapters — so it is aria-hidden; the visible
 * title is a real heading for orientation. Static rows under reduced motion.
 */
export function Filmstrip() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const scrub = { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 };
        gsap.fromTo(q(`.${s.rowTop}`), { xPercent: 4 }, { xPercent: -28, ease: 'none', scrollTrigger: scrub });
        gsap.fromTo(q(`.${s.rowBottom}`), { xPercent: -30 }, { xPercent: 2, ease: 'none', scrollTrigger: { ...scrub } });
        gsap.fromTo(q(`.${s.still} img`), { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { ...scrub } });
        gsap.fromTo(q(`.${s.title} span`), { yPercent: 110 }, {
          yPercent: 0, stagger: 0.08, duration: 1.2, ease: 'aether',
          scrollTrigger: { trigger: q(`.${s.title}`)[0], start: 'top 85%', once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const row = (items: Still[], cls: string | undefined) => (
    <div className={`${s.row} ${cls ?? ""}`} aria-hidden="true" data-skew>
      {items.map((it) => (
        <figure key={it.asset.id} className={s.still}>
          <div className={s.frame}>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-optimised static rendition */}
            <img src={it.asset.webp[0]!.src} alt="" data-lens="" width={it.asset.webp[0]!.width} height={it.asset.webp[0]!.height} loading="lazy" decoding="async" />
          </div>
          <figcaption className={s.cap}>
            <span className={s.time}>{it.time}</span>
            <span>{it.place}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );

  return (
    <section ref={root} className={`theme-dark ${s.film}`} aria-labelledby="film-title">
      {row(top, s.rowTop)}
      <h2 id="film-title" className={s.title}>
        <span className={s.mask}><span>A day at</span></span>{' '}
        <span className={s.mask}><span><em>Vesper Lake.</em></span></span>
      </h2>
      {row(bottom, s.rowBottom)}
    </section>
  );
}
