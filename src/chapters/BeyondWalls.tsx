'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { photos, type PhotoAsset } from '@/content/assets';
import { ResponsivePicture } from '@/components/media/ResponsivePicture';
import { gsap, MQ, ScrollTrigger, useGSAP, prefersReducedMotion } from '@/lib/gsap';
import { scrollToY } from '@/lib/scroll';
import s from './BeyondWalls.module.css';

/** The pinned stage runs on desktop with motion; everywhere else, a swipeable carousel. */
const STAGED = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)';
const subscribeStaged = (cb: () => void) => {
  const mq = window.matchMedia(STAGED);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};

interface Scene { id: string; title: string; text: string; asset: PhotoAsset }

const scenes: Scene[] = [
  { id: 'living', title: 'Living', asset: photos.I01, text: 'Linen and graphite stone. The sofa faces the lake and the bronze mullions frame the horizon.' },
  { id: 'kitchen', title: 'Kitchen & dining', asset: photos.I02, text: 'A walnut-and-stone island set parallel to the glass; the table sits at the lake façade.' },
  { id: 'suite', title: 'West suite', asset: photos.I03, text: 'One recessed window, a low linen bed and the shadow of walnut slats.' },
];

/**
 * 03 · Beyond the Walls
 * Desktop with motion: a pinned stage. Each cut travels across the frame like
 * a bronze mullion passing the camera (storyboard: "cut by the window
 * mullion"); the held shot pushes in slowly. Scene buttons jump to each shot.
 * Compact or reduced motion: the same scenes stacked in reading order.
 */
export function BeyondWalls() {
  const root = useRef<HTMLElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const stopsRef = useRef<number[]>([0, 0.5, 1]);
  const [active, setActive] = useState(0);
  const [staged, setStaged] = useState(false);
  const carousel = useSyncExternalStore(subscribeStaged, () => !window.matchMedia(STAGED).matches, () => false);
  const [emblaRef, embla] = useEmblaCarousel({ active: carousel, align: 'start', containScroll: 'trimSnaps', duration: 30 });
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setSlide(embla.selectedScrollSnap());
    embla.on('select', onSelect).on('reInit', onSelect);
    return () => { embla.off('select', onSelect).off('reInit', onSelect); };
  }, [embla]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.desktopMotion, () => {
        setStaged(true);
        const q = gsap.utils.selector(root);
        const frames = q(`.${s.shot}`);
        const imgs = q(`.${s.shot} img`);
        const mullion = q(`.${s.mullion}`)[0]!;

        const tl = gsap.timeline({ defaults: { ease: 'none' } });
        tl.addLabel('scene0', 0).fromTo(imgs[0]!, { scale: 1.0 }, { scale: 1.06, duration: 1 }, 0);

        for (let i = 1; i < frames.length; i++) {
          const at = i * 1.4 - 0.4;
          const slats = frames[i]!.querySelectorAll(`.${s.slats} > span`);
          if (slats.length) {
            // The suite is clad in walnut slats: the cut opens like those slats turning.
            tl.set(frames[i]!, { clipPath: 'inset(0% 0% 0% 0%)' }, at)
              .fromTo(slats, { scaleX: 1 }, { scaleX: 0, duration: 0.5, stagger: 0.022, ease: 'power2.inOut' }, at);
          } else if (i === 1) {
            // Living -> kitchen: the camera pushes through the glazing (zoom-through) and the next room settles in.
            tl.to(imgs[0]!, { scale: 1.9, transformOrigin: '62% 46%', duration: 0.6, ease: 'power2.in' }, at)
              .fromTo(frames[i]!, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.inOut' }, at + 0.3);
          } else {
            tl.fromTo(frames[i]!, { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power2.inOut' }, at)
              // transform, not left: no layout work and no layout shift.
              .set(mullion, { x: () => (mullion.parentElement?.clientWidth ?? 0), autoAlpha: 1 }, at)
              .to(mullion, { x: 0, duration: 0.6, ease: 'power2.inOut' }, at)
              .set(mullion, { autoAlpha: 0 }, at + 0.6);
          }
          tl.fromTo(imgs[i]!, { scale: i === 1 ? 1.45 : 1.12 }, { scale: 1.0, duration: 0.6, ease: 'power2.out' }, at)
            .addLabel(`scene${i}`, at + 0.6)
            .to(imgs[i]!, { scale: 1.06, duration: 0.8 }, at + 0.6);
        }

        const total = tl.duration();
        stopsRef.current = scenes.map((_, i) => (tl.labels[`scene${i}`] ?? 0) / total);

        stRef.current = ScrollTrigger.create({
          trigger: q(`.${s.stage}`)[0],
          start: 'top top',
          end: '+=260%',
          pin: true,
          scrub: 0.5,
          animation: tl,
          invalidateOnRefresh: true,
          // Each room settles into frame after the wheel stops.
          snap: {
            snapTo: (value: number) => stopsRef.current.reduce((best, s0) => (Math.abs(s0 - value) < Math.abs(best - value) ? s0 : best), 0),
            duration: { min: 0.25, max: 0.6 }, delay: 0.2, ease: 'power2.inOut',
          },
          onUpdate: (self) => {
            const p = self.progress;
            // Active scene = last scene whose cut has passed its midpoint.
            const idx = stopsRef.current.reduce((acc, stop, i) => (p >= stop - 0.12 ? i : acc), 0);
            setActive(idx);
          },
        });

        return () => {
          setStaged(false);
          stRef.current = null;
        };
      });


      // Bridge shot: slow drift behind the quote.
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        gsap.fromTo(q(`.${s.bridgeFrame} img`), { yPercent: -6, scale: 1.08 }, {
          yPercent: 6, scale: 1.0, ease: 'none',
          scrollTrigger: { trigger: q(`.${s.bridge}`)[0], start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  const goTo = useCallback((index: number) => {
    const st = stRef.current;
    if (!st) return;
    const stop = stopsRef.current[index] ?? 0;
    const top = st.start + (st.end - st.start) * stop + 2;
    scrollToY(top, { immediate: prefersReducedMotion() });
  }, []);

  return (
    <section ref={root} id="beyond-the-walls" className={`theme-walnut ${s.chapter}`} data-curtain aria-labelledby="walls-title">
      <div className={`wrap ${s.intro}`}>
        <p className="label chapter-mark" data-num="03">03 — Beyond the Walls</p>
        <h2 id="walls-title" className={`display ${s.title}`} data-split="lines">
          The floor never <em>stops at the glass.</em>
        </h2>
        <p className={`lead ${s.lead}`} data-split="focus">
          Inside, the limestone runs on beneath the glazing, across the terrace, to the water. The horizon stays; only the
          scale changes.
        </p>
      </div>

      <div className={s.stage} data-scene data-staged={staged ? '' : undefined}>
        <div className={`wrap ${s.stageInner}`}>
          <div className={s.rail}>
            <p className={`label ${s.railCount}`} aria-hidden={!staged}>
              <span className={s.railNum}>{String(active + 1).padStart(2, '0')}</span> / {String(scenes.length).padStart(2, '0')}
            </p>
            <ol className={s.sceneList} aria-label="Interior scenes">
              {scenes.map((scene, i) => (
                <li key={scene.id}>
                  <button
                    type="button"
                    className={s.sceneButton}
                    aria-current={staged && i === active ? 'step' : undefined}
                    onClick={() => goTo(i)}
                    tabIndex={staged ? 0 : -1}
                  >
                    <span className={s.sceneTitle}>{scene.title}</span>
                  </button>
                  <p className={s.sceneText} aria-hidden="true">{scene.text}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className={s.viewport} ref={emblaRef} data-carousel={carousel ? '' : undefined}>
          <div className={s.shots}>
            {scenes.map((scene, i) => (
              <figure key={scene.id} className={s.shotFigure} style={{ zIndex: i + 1 }}>
                <div className={`frame ${s.shot}`} style={{ aspectRatio: `${scene.asset.width} / ${scene.asset.height}` }}>
                  <ResponsivePicture asset={scene.asset} sizes="(min-width: 1024px) 64vw, 92vw" />
                  {scene.id === 'suite' && (
                    <span className={s.slats} aria-hidden="true">
                      {Array.from({ length: 14 }, (_, k) => <span key={k} />)}
                    </span>
                  )}
                </div>
                <figcaption className={s.shotCaption}>
                  <span className={s.shotTitle}>{scene.title}</span>
                  <span className={s.shotText}>{scene.text}</span>
                </figcaption>
              </figure>
            ))}
          </div>
            <span className={s.mullion} aria-hidden="true" />
          </div>
          {carousel && (
            <div className={s.carouselControls}>
              <p className={`label ${s.carouselCount}`} aria-live="polite">
                <span className={s.railNum}>{String(slide + 1).padStart(2, '0')}</span> / {String(scenes.length).padStart(2, '0')}
                <span className="sr-only">: {scenes[slide]?.title}</span>
              </p>
              <div className={s.dots} role="group" aria-label="Interior scenes">
                {scenes.map((sc, i) => (
                  <button key={sc.id} type="button" aria-label={`Show ${sc.title}`} aria-current={i === slide ? 'true' : undefined} onClick={() => embla?.scrollTo(i)} />
                ))}
              </div>
              <div className={s.arrows}>
                <button type="button" onClick={() => embla?.scrollPrev()} disabled={slide === 0} aria-label="Previous scene">←</button>
                <button type="button" onClick={() => embla?.scrollNext()} disabled={slide === scenes.length - 1} aria-label="Next scene">→</button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={s.bridge}>
        <div className={`wrap ${s.bridgeInner}`}>
          <blockquote className={s.quote}>
            <p>“The terrace is the last room of the house — and the first room of the lake.”</p>
          </blockquote>
          <figure className={s.bridgeFigure}>
            <div className={`frame ${s.bridgeFrame}`} data-skew>
              <ResponsivePicture asset={photos.A02} sizes="(min-width: 1024px) 66vw, 100vw" />
            </div>
            <figcaption className="label">Terrace threshold · 30 × 5 m of limestone</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
