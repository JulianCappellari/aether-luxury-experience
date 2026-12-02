'use client';

import { useRef, useState } from 'react';
import { photos } from '@/content/assets';
import { ResponsivePicture } from '@/components/media/ResponsivePicture';
import { gsap, MQ, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { ViewingForm } from './ViewingForm';
import s from './PrivateViewing.module.css';

/**
 * 07 · Private Viewing
 * Bookend to the arrival.
 * Desktop with motion (pinned): the lit house waits as a small card between
 * two parting words — PRIVATE / VIEWING. Scrolling opens the card to the full
 * frame as the words slide apart like doors, then the invitation appears.
 * Compact: the lit house opens from the same slab band as the hero.
 * Text sits in Codex's measured copy-safe reserve (C01 left, C02 sky).
 */
export function PrivateViewing() {
  const root = useRef<HTMLElement>(null);
  const [staged, setStaged] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.desktopMotion, () => {
        setStaged(true);
        const q = gsap.utils.selector(root);
        const tl = gsap.timeline({ defaults: { ease: 'none' } });
        tl.fromTo(q(`.${s.media}`), { clipPath: 'inset(27% 35% 27% 35% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1, ease: 'power2.inOut' }, 0)
          .fromTo(q(`.${s.media} img`), { scale: 1.15 }, { scale: 1, duration: 1.1, ease: 'power2.out' }, 0)
          .fromTo(q(`.${s.scrim}`), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 0.6)
          .fromTo(q(`.${s.partLeft}`), { xPercent: 0 }, { xPercent: -70, autoAlpha: 0, duration: 0.9, ease: 'power2.in' }, 0.05)
          .fromTo(q(`.${s.partRight}`), { xPercent: 0 }, { xPercent: 70, autoAlpha: 0, duration: 0.9, ease: 'power2.in' }, 0.05)
          .fromTo(q(`.${s.headline} > *`), { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.35, ease: 'power3.out' }, 0.85)
          .to({}, { duration: 0.25 });
        const st = ScrollTrigger.create({
          trigger: q(`.${s.strip}`)[0], start: 'top top', end: '+=170%', pin: true, pinType: 'transform', scrub: 0.6, animation: tl, anticipatePin: 1,
        });
        return () => { st.kill(); tl.kill(); setStaged(false); };
      });

      // The arrival path slides up inside its frame as the form comes into view.
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        gsap.fromTo(q(`.${s.arrivalFrame} img`), { yPercent: -8, scale: 1.12 }, {
          yPercent: 8, scale: 1.12, ease: 'none',
          scrollTrigger: { trigger: q(`.${s.arrivalFrame}`)[0], start: 'top bottom', end: 'bottom top', scrub: true },
        });
        gsap.fromTo(q(`.${s.arrivalFrame}`), { clipPath: 'inset(100% 0% 0% 0%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut',
          scrollTrigger: { trigger: q(`.${s.arrivalFrame}`)[0], start: 'top 92%', end: 'top 50%', scrub: 0.5 },
        });
      });

      mm.add(MQ.compactMotion, () => {
        const q = gsap.utils.selector(root);
        const strip = q(`.${s.strip}`)[0];
        gsap.timeline({ scrollTrigger: { trigger: strip, start: 'top 90%', end: 'center 55%', scrub: 0.5 } })
          .fromTo(q(`.${s.media}`), { clipPath: 'inset(45% 0% 52% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut' }, 0)
          .fromTo(q(`.${s.media} img`), { scale: 1.15 }, { scale: 1, ease: 'power1.out' }, 0)
          .fromTo(q(`.${s.headline} > *`), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, stagger: 0.1, ease: 'power2.out' }, 0.45);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="private-viewing" data-scene className={`theme-dark ${s.chapter}`} aria-labelledby="viewing-title" data-staged={staged ? '' : undefined}>
      <div className={s.strip}>
        <div className={s.media}>
          <ResponsivePicture asset={photos.C01} portrait={photos.C02} sizes="100vw" className={s.picture} />
          <div className={s.scrim} aria-hidden="true" />
        </div>
        <p className={s.part} aria-hidden="true">
          <span className={s.partLeft}>Private</span>
          <span className={s.partRight}>Viewing</span>
        </p>
        <div className={`wrap ${s.headlineWrap}`}>
          <div className={s.headline}>
            <p className="label chapter-mark">07 — Private Viewing</p>
            <h2 id="viewing-title" className={s.title}>
              Your private <em>viewing.</em>
            </h2>
            <p className={s.sub}>Walk the slab at the hour you choose.</p>
          </div>
        </div>
      </div>

      <div className={`wrap ${s.body}`}>
        <div className={s.aside}>
          <figure className={s.arrival}>
            <div className={`frame ${s.arrivalFrame}`} data-skew>
              <ResponsivePicture asset={photos.N01} sizes="(min-width: 1024px) 30vw, 92vw" />
            </div>
            <figcaption className="label">The path from the north · Where every visit begins</figcaption>
          </figure>
          <h3 className={s.asideTitle}>By appointment, at your hour.</h3>
          <p className="body-copy">
            Choose a window and how you would like to visit — in person, or a guided virtual walkthrough of the plan and
            light studies you have just explored.
          </p>
          <div className={s.disclaimer}>
            <p className="label">About this demonstration</p>
            <p>
              Vesper Lake Residence and its sale are fictional. In a real deployment this form would connect to a confirmed
              contact channel with its own consent and retention policy. Here it demonstrates validation, error recovery and
              confirmation states — and transmits nothing.
            </p>
          </div>
        </div>
        <div className={s.formCol}>
          <ViewingForm />
        </div>
      </div>
    </section>
  );
}
