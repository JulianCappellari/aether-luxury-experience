'use client';

import { Fragment, useRef, useState } from 'react';
import { photos, type PhotoAsset } from '@/content/assets';
import { ResponsivePicture } from '@/components/media/ResponsivePicture';
import { gsap, MQ, ScrollTrigger, useGSAP } from '@/lib/gsap';
import s from './Manifesto.module.css';

/**
 * Interlude between Form & Space and Beyond the Walls.
 *
 * Shot list (desktop, motion):
 *  1. Pinned statement. Each word lights from 40 % (still ≥ 3:1 for large text) to full ink as the scroll
 *     reads it; small photographic "pills" open inside the sentence where the
 *     words name a material or a place.
 *  2. The statement lifts away; one giant word — LIVING — is cut out of the
 *     living-room photograph.
 *  3. The camera dives through the stem of its "I": the letter grows until
 *     the photograph is the whole frame, and the sharp image takes over.
 *     Chapter 03 (the interiors) starts from that room.
 * Compact / reduced motion: the statement reads normally (words lit by scroll
 * on compact, static with reduced motion) and the cut-out word is static.
 * Without JS: everything is plain, legible text.
 */

type Token = string | { pill: PhotoAsset; label: string };

const statement: Token[] = [
  'A house measured not in rooms, but in',
  { pill: photos.A03, label: 'horizon' },
  'horizon. Thirty metres of',
  { pill: photos.M01, label: 'limestone' },
  'limestone, one line of',
  { pill: photos.T01, label: 'glass' },
  'glass — and a lake',
  { pill: photos.T04, label: 'lake' },
  'that finishes every sentence.',
];

const zoomFill = photos.I01.webp[0]!.src;

export function Manifesto() {
  const root = useRef<HTMLElement>(null);
  const [staged, setStaged] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.desktopMotion, () => {
        setStaged(true);
        const q = gsap.utils.selector(root);
        const knock = q(`.${s.knock}`)[0] as HTMLElement;
        const word = q(`.${s.zoomWord}`)[0] as HTMLElement;
        const stem = q('[data-stem]')[0] as HTMLElement;
        // Offsets are layout values (transforms ignored), so this is safe mid-scrub.
        const aim = () => {
          const x = word.offsetLeft + stem.offsetLeft + stem.offsetWidth / 2;
          const y = word.offsetTop + stem.offsetTop + stem.offsetHeight * 0.55;
          gsap.set(knock, { transformOrigin: `${x}px ${y}px` });
        };

        const tl = gsap.timeline({ defaults: { ease: 'none' } });
        // Rack focus: each word sharpens as it lights.
        tl.fromTo(q(`.${s.word}`), { opacity: 0.4, filter: 'blur(5px)' }, { opacity: 1, filter: 'blur(0px)', duration: 0.12, stagger: 0.05 }, 0)
          .fromTo(q(`.${s.pill}`), { width: 0, marginInline: 0 }, { width: '1.9em', marginInline: '0.12em', duration: 0.3, stagger: 0.32, ease: 'power2.out' }, 0.1)
          .fromTo(q(`.${s.pill} img`), { scale: 1.6 }, { scale: 1, duration: 0.3, stagger: 0.32, ease: 'power2.out' }, 0.1)
          .addLabel('statement')
          .to(q(`.${s.statement}`), { autoAlpha: 0, yPercent: -18, duration: 0.35, ease: 'power2.in' }, 'statement+=0.15')
          // The photograph sits under a dark plate with the word cut out of it.
          .fromTo([q(`.${s.zoomImage}`)[0]!, knock], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 'statement+=0.4')
          .fromTo(word, { opacity: 0, scale: 0.86, yPercent: 8 }, { opacity: 1, scale: 1, yPercent: 0, duration: 0.45, ease: 'power2.out' }, 'statement+=0.4')
          .fromTo(q(`.${s.zoomImage} img`), { scale: 1.18 }, { scale: 1, duration: 1.9, ease: 'power1.inOut' }, 'statement+=0.4')
          .fromTo(q(`.${s.zoomKicker}`), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.25 }, 'statement+=0.6')
          .addLabel('dive', '+=0.3')
          .to(q(`.${s.zoomKicker}`), { autoAlpha: 0, duration: 0.15 }, 'dive')
          // Dive through the stem of the "I": only the cut-out grows, the photo stays sharp.
          .fromTo(knock, { scale: 1 }, { scale: 90, duration: 1.1, ease: 'power3.in', immediateRender: false }, 'dive')
          .set(knock, { autoAlpha: 0 }, 'dive+=1.1')
          .fromTo(q(`.${s.zoomCaption}`), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.25 }, 'dive+=1.0')
          .to({}, { duration: 0.35 });

        const st = ScrollTrigger.create({
          trigger: q(`.${s.stage}`)[0],
          start: 'top top',
          end: '+=320%',
          pin: true,
          scrub: 0.7,
          animation: tl,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: aim,
        });
        requestAnimationFrame(aim);
        // The photo is hidden until the cut-out appears, so lazy loading would
        // start too late: fetch it once the scene is a screen and a half away.
        const warm = ScrollTrigger.create({
          trigger: root.current, start: 'top bottom+=150%', once: true,
          onEnter: () => { const img = q(`.${s.zoomImage} img`)[0] as HTMLImageElement | undefined; if (img) img.loading = 'eager'; },
        });

        return () => { st.kill(); warm.kill(); tl.kill(); setStaged(false); };
      });

      // Compact screens: words light up as they are read; no pin.
      mm.add(MQ.compactMotion, () => {
        const q = gsap.utils.selector(root);
        gsap.fromTo(q(`.${s.word}`), { opacity: 0.4 }, {
          opacity: 1, stagger: 0.05, ease: 'none',
          scrollTrigger: { trigger: q(`.${s.statement}`)[0], start: 'top 80%', end: 'bottom 45%', scrub: true },
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="manifesto" className={`theme-dark ${s.manifesto}`} aria-label="Manifesto" data-staged={staged ? '' : undefined}>
      <div className={s.stage}>
        <div className={`wrap ${s.statementWrap}`}>
          <p className={s.statement}>
            {statement.map((token, i) =>
              typeof token === 'string' ? (
                <Fragment key={i}>
                  {token.split(' ').map((w, j) => (
                    <Fragment key={j}>
                      <span className={s.word}>{w}</span>{' '}
                    </Fragment>
                  ))}
                </Fragment>
              ) : (
                <Fragment key={i}>
                  <span className={s.pill} aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element -- small pre-optimised thumbnail */}
                    <img src={token.pill.webp[0]!.src} alt="" width={token.pill.webp[0]!.width} height={token.pill.webp[0]!.height} loading="lazy" decoding="async" />
                  </span>{' '}
                </Fragment>
              ),
            )}
          </p>
        </div>

        <div className={s.zoom} aria-hidden="true">
          <div className={s.zoomImage}>
            <ResponsivePicture asset={photos.I01} sizes="100vw" decorative />
            <div className={s.zoomShade} />
            <p className={`label ${s.zoomCaption}`}>Inside the pavilion · Living</p>
          </div>
          <div className={s.knock}>
            <p className={s.zoomWord} style={{ backgroundImage: `url(${zoomFill})` }}>
              L<span data-stem>I</span>VING
            </p>
          </div>
          <p className={`label ${s.zoomKicker}`}>Scroll into the room</p>
        </div>
      </div>
    </section>
  );
}
