'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { photos } from '@/content/assets';
import { planPercent, zones, type ZoneId } from '@/content/residence';
import { ResponsivePicture } from '@/components/media/ResponsivePicture';
import { gsap, MQ, useGSAP } from '@/lib/gsap';
import { ResidencePlan } from './ResidencePlan';
import { play } from '@/lib/sound';
import s from './ExploreAether.module.css';

/**
 * 06 · Explore Aether
 * The plan is the map of everything seen so far. Two equivalent ways to
 * choose a space: markers on the plan (pointer/touch/keyboard) and a list
 * (keyboard, screen readers, small screens). Arrow keys move through both.
 */
export function ExploreAether() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<ZoneId>('living');
  const [hovered, setHovered] = useState<ZoneId | null>(null);
  const reduce = useReducedMotion() ?? false;
  const markerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const listRefs = useRef<(HTMLButtonElement | null)[]>([]);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        gsap.fromTo(q('[data-plan-draw] path'), { drawSVG: '0%' }, {
          drawSVG: '100%', ease: 'none', stagger: 0.05,
          scrollTrigger: { trigger: q(`.${s.sheet}`)[0], start: 'top 75%', end: 'center 50%', scrub: 0.6 },
        });
        gsap.fromTo(q(`.${s.sheet}`), { clipPath: 'inset(0% 0% 100% 0%)', rotateX: 52, transformPerspective: 1500, transformOrigin: '50% 0%', yPercent: 6 }, {
          clipPath: 'inset(0% 0% 0% 0%)', rotateX: 0, yPercent: 0, ease: 'power2.inOut',
          scrollTrigger: { trigger: q(`.${s.sheet}`)[0], start: 'top 85%', end: 'top 35%', scrub: 0.5 },
        });
        // Establishing shot: the camera pulls back from the lit pavilion to the whole site.
        const aerial = q(`.${s.aerial}`)[0]!;
        gsap.timeline({ scrollTrigger: { trigger: aerial, start: 'top 95%', end: 'bottom 60%', scrub: 0.6 } })
          .fromTo(aerial, { clipPath: 'inset(18% 22% 18% 22% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut' }, 0)
          .fromTo(q(`.${s.aerial} img`), { scale: 1.6, transformOrigin: '50% 40%' }, { scale: 1, ease: 'power2.out' }, 0);
        // opacity (not autoAlpha) so names stay in the accessibility tree.
        gsap.fromTo(q(`.${s.dot}, .${s.markerLabel}`), { scale: 0, opacity: 0 }, {
          scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(2)', stagger: 0.08,
          scrollTrigger: { trigger: q(`.${s.sheet}`)[0], start: 'top 40%' },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const zone = zones.find((z) => z.id === active)!;
  const photo = photos[zone.photo];

  const onArrows = (group: 'list' | 'markers') => (event: React.KeyboardEvent) => {
    const i = zones.findIndex((z) => z.id === active);
    let next = i;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (i + 1) % zones.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (i - 1 + zones.length) % zones.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = zones.length - 1;
    else return;
    event.preventDefault();
    setActive(zones[next]!.id);
    (group === 'list' ? listRefs : markerRefs).current[next]?.focus();
  };

  return (
    <section ref={root} id="explore" className={`theme-dark ${s.chapter}`} data-curtain aria-labelledby="explore-title">
      <div className="wrap">
        <header className={s.intro}>
          <p className="label chapter-mark" data-num="06">06 — Explore Aether</p>
          <h2 id="explore-title" className={`display ${s.title}`} data-split="carve">
            Choose a room. <em>Step inside.</em>
          </h2>
          <p className={`lead ${s.lead}`} data-split="focus">
            The plan gathers everything you have seen. Choose a space on the drawing or the list and
            step into the room it describes.
          </p>
        </header>

        <figure className={s.aerialFigure}>
          <div className={`frame ${s.aerial}`} data-skew>
            <ResponsivePicture asset={photos.N02} sizes="(min-width: 1680px) 1536px, 92vw" />
          </div>
          <figcaption className={`label ${s.aerialCaption}`}>
            <span>From above · Blue hour</span>
            <span>The plan below draws this footprint</span>
          </figcaption>
        </figure>

        <div className={s.layout}>
          <div className={s.planCol}>
            <ul className={s.zoneList} aria-label="Spaces" onKeyDown={onArrows('list')}>
              {zones.map((z, i) => (
                <li key={z.id}>
                  <button
                    ref={(el) => { listRefs.current[i] = el; }}
                    type="button"
                    className={s.zoneButton}
                    data-magnetic
                    aria-pressed={active === z.id}
                    aria-controls="explore-detail"
                    onClick={() => { play('select'); setActive(z.id); }}
                    onMouseEnter={() => setHovered(z.id)}
                    onMouseLeave={() => setHovered(null)}
                  >
                    <span className={s.zoneIndex} aria-hidden="true">{i + 1}</span>
                    <span className={s.zoneName}>{z.label}</span>
                    <span className={s.zoneArea}>{z.area} m²</span>
                  </button>
                </li>
              ))}
            </ul>

            <div className={s.sheet}>
              <ResidencePlan active={active} hovered={hovered} className={s.plan} labelClass={s.planLabel} />
              <div className={s.markers} onKeyDown={onArrows('markers')}>
                {zones.map((z, i) => {
                  const pos = planPercent(z.point);
                  return (
                    <button
                      key={z.id}
                      ref={(el) => { markerRefs.current[i] = el; }}
                      type="button"
                      className={s.marker}
                      style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
                      aria-pressed={active === z.id}
                      aria-controls="explore-detail"
                      onClick={() => { play('select'); setActive(z.id); }}
                      onMouseEnter={() => setHovered(z.id)}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered(z.id)}
                      onBlur={() => setHovered(null)}
                    >
                      <span className={s.dot} aria-hidden="true">{i + 1}</span>
                      <span className={s.markerLabel}>{z.label}</span>
                      <span className="sr-only">, {z.area} square metres, on the plan</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <p className={`fine-print ${s.planNote}`}>Illustrative plan · North up · Fictional dimensions</p>
          </div>

          <article id="explore-detail" className={s.detail} aria-labelledby="explore-detail-title">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={zone.id}
                className={s.detailMotion}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12, transition: { duration: 0.25, ease: [0.65, 0, 0.35, 1] } }}
              >
                <motion.div
                  className={`frame ${s.detailFrame}`}
                  initial={reduce ? false : { clipPath: 'inset(0% 0% 0% 100%)' }}
                  animate={{ clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 0.8, ease: [0.65, 0, 0.35, 1] } }}
                >
                  <ResponsivePicture asset={photo} sizes="(min-width: 1024px) 40vw, 92vw" />
                </motion.div>
                <div className={s.detailBody}>
                  <p className={`label ${s.detailMeta}`}>
                    <span>{zone.dimensions}</span>
                    <span>{zone.area} m²</span>
                  </p>
                  <h3 id="explore-detail-title" className={s.detailTitle}>{zone.label}</h3>
                  <p className={s.detailSummary}>{zone.summary}</p>
                  <p className={s.detailText}>{zone.detail}</p>
                </div>
              </motion.div>
            </AnimatePresence>
            <p className="sr-only" aria-live="polite">Showing {zone.label}, {zone.area} square metres.</p>
          </article>
        </div>
      </div>
    </section>
  );
}
