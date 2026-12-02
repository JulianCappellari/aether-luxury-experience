'use client';

import { useRef } from 'react';
import { photos } from '@/content/assets';
import { elevationBands, facts } from '@/content/residence';
import { ResponsivePicture } from '@/components/media/ResponsivePicture';
import { gsap, MQ, useGSAP } from '@/lib/gsap';
import { Elevation } from './Elevation';
import s from './FormSpace.module.css';

/**
 * 02 · Form & Space
 * The façade opens from the same slab band the hero closed onto; the
 * elevation then draws itself and fills west → centre → east in step with
 * the three bodies it describes. A03 follows as location and scale.
 */
export function FormSpace() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);

        gsap.fromTo(q(`.${s.horizon}`), { scaleX: 0 }, {
          scaleX: 1, ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top 95%', end: 'top 40%', scrub: true },
        });


        // Façade: band → full frame, camera settles.
        const facade = q(`.${s.facade}`)[0]!;
        gsap.timeline({ scrollTrigger: { trigger: facade, start: 'top 92%', end: 'center 55%', scrub: 0.5 } })
          .fromTo(facade, { clipPath: 'inset(47% 0% 47% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut' }, 0)
          .fromTo(q(`.${s.facade} img`), { scale: 1.18 }, { scale: 1, ease: 'power1.out' }, 0);

        // Elevation: line work draws, then bands fill in reading order.
        const elev = q(`.${s.elevationFigure}`)[0];
        const tl = gsap.timeline({ scrollTrigger: { trigger: elev, start: 'top 85%', end: 'bottom 50%', scrub: 0.6 } });
        tl.fromTo(q('[data-draw]'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 1, stagger: 0.08, ease: 'none' }, 0);
        (['west', 'centre', 'east'] as const).forEach((band, i) => {
          const at = 0.9 + i * 0.55;
          tl.fromTo(q(`[data-band="${band}"] [data-fill]`), { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'none' }, at);
          // Text stays at full contrast; only its rule draws in step with the band.
          tl.fromTo(q(`[data-caption="${band}"] .${s.bandRule}`), { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: 'none' }, at);
        });

        // Fine pointer: hovering a caption spotlights its body in the drawing.
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          (['west', 'centre', 'east'] as const).forEach((band) => {
            const cap = q(`[data-caption="${band}"]`)[0];
            if (!cap) return;
            const others = q('[data-band]').filter((g) => (g as HTMLElement).dataset.band !== band);
            const own = q(`[data-band="${band}"]`);
            cap.addEventListener('pointerenter', () => { gsap.to(others, { opacity: 0.25, duration: 0.4, ease: 'aether-snap' }); gsap.to(own, { opacity: 1, duration: 0.4 }); });
            cap.addEventListener('pointerleave', () => gsap.to(q('[data-band]'), { opacity: 1, duration: 0.5, ease: 'aether-snap' }));
          });
        }

        // Location & scale: layered parallax between photo and data.
        gsap.fromTo(q(`.${s.shore} img`), { yPercent: -7 }, {
          yPercent: 7, ease: 'none',
          scrollTrigger: { trigger: q(`.${s.shore}`)[0], start: 'top bottom', end: 'bottom top', scrub: true },
        });
        gsap.fromTo(q(`.${s.facts}`), { y: 80 }, {
          y: -40, ease: 'none',
          scrollTrigger: { trigger: q(`.${s.location}`)[0], start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="form-and-space" className={`theme-paper ${s.chapter}`} aria-labelledby="form-title">
      <span className={s.horizon} aria-hidden="true" />
      <div className="wrap">
        <header className={s.intro}>
          <p className={`label chapter-mark ${s.mark}`} data-num="02">02 — Form &amp; Space</p>
          <h2 id="form-title" className={`display ${s.title}`} data-split="lines">
            One line, <em>three bodies.</em>
          </h2>
          <p className={`lead ${s.lead}`} data-split="focus">
            A single storey parallel to the shore. One flat slab — a 0.40 m edge, a 1.8 m overhang — ties together a walnut
            suite, a glass pavilion and a limestone wall.
          </p>
        </header>

        <figure className={s.facadeFigure}>
          <div className={`frame ${s.facade}`} data-skew>
            <ResponsivePicture asset={photos.A01} sizes="(min-width: 1680px) 1536px, 92vw" />
          </div>
          <figcaption className={`label ${s.caption}`}>
            <span>The South Façade</span>
            <span>Looking north from the lake</span>
          </figcaption>
        </figure>

        <figure className={s.elevationFigure}>
          <div className={s.elevationDrawing}>
            <Elevation className={s.elevation} />
          </div>
          <figcaption className={s.bands}>
            {elevationBands.map((band) => (
              <div key={band.id} className={s.band} data-caption={band.id} style={{ flexGrow: band.span }}>
                <span className={s.bandRule} aria-hidden="true" />
                <p className={`label ${s.bandSpan}`}>
                  {band.from}–{band.from + band.span} m
                </p>
                <p className={s.bandName}>{band.name}</p>
                <p className={s.bandMaterial}>{band.material}</p>
              </div>
            ))}
          </figcaption>
        </figure>

        <div className={s.location}>
          <figure className={s.shoreFigure}>
            <div className={`frame ${s.shore}`} data-skew>
              <ResponsivePicture asset={photos.A03} sizes="(min-width: 1024px) 58vw, 92vw" />
            </div>
            <figcaption className={`label ${s.caption}`}>
              <span>The Shoreline</span>
              <span>One line in the folds of the coast</span>
            </figcaption>
          </figure>
          <div className={s.facts}>
            <h3 className={s.factsTitle}>The residence in figures</h3>
            <dl className={s.factList}>
              {facts.map((f) => (
                <div key={f.term} className={s.fact}>
                  <dt className="label">{f.term}</dt>
                  <dd>
                    <span className={s.factValue} data-count>{f.value}</span>
                    <span className={s.factNote}>{f.note}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="fine-print">All dimensions are illustrative and fictional.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
