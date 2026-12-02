'use client';

import { useRef } from 'react';
import { photos } from '@/content/assets';
import { ResponsivePicture } from '@/components/media/ResponsivePicture';
import { PRELOADER_EXIT } from '@/components/motion/Preloader';
import { gsap, MQ, ScrollTrigger, useGSAP } from '@/lib/gsap';
import type { HeroGL } from '@/gl/HeroGL';
import { RollText } from '@/components/motion/RollText';
import s from './Arrival.module.css';

const LETTERS = 'AETHER'.split('');
const DESKTOP_GL = '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

/**
 * 01 · The Arrival
 * Entry (after the preloader splits along the slab line): the photograph opens
 * from the same slit while the camera settles; the wordmark rises from a mask.
 * Desktop with a fine pointer: once settled, a WebGL plate (Three.js, lazy
 * loaded) replaces the still with a restrained 2.5D drift that follows the
 * pointer, plus film grain; scroll dollies toward the pavilion.
 * Exit (desktop): pinned briefly, letters drift apart and the frame closes
 * back onto the slab line — the cut that chapter 02 picks up.
 */
export function Arrival() {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<HeroGL | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Compact screens: no entry choreography — the hero is the LCP and shows at once.
      mm.add(MQ.compactMotion, () => {
        document.documentElement.classList.add('hero-ready');
        // The phone entrance is pure CSS (Arrival.module.css): nothing waits for hydration, so LCP is unchanged.
        return () => document.documentElement.classList.remove('hero-ready');
      });

      mm.add(MQ.desktopMotion, () => {
        document.documentElement.classList.add('hero-ready');
        const q = gsap.utils.selector(root);
        const intro = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
        intro
          .set(q('[data-hero-hide]'), { visibility: 'visible' })
          .fromTo(q(`.${s.slab}`), { scaleX: 0, autoAlpha: 1 }, { scaleX: 1, duration: 0.7, ease: 'power2.inOut' }, 0)
          .fromTo(q(`.${s.aperture}`), { clipPath: 'inset(41% 0% 57.5% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.7, ease: 'expo.inOut' }, 0.1)
          .fromTo(q(`.${s.media} img`), { scale: 1.16 }, { scale: 1, duration: 3, ease: 'power3.out' }, 0.1)
          .to(q(`.${s.slab}`), { autoAlpha: 0, duration: 0.5, ease: 'power1.out' }, 0.9)
          .fromTo(q(`.${s.char}`), { yPercent: 112, rotate: 6 }, { yPercent: 0, rotate: 0, duration: 1.25, stagger: 0.06 }, 0.75)
          .fromTo(q('[data-hero-fade]'), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08, ease: 'power3.out' }, 1.1)
          // Low sun catching the glass once, left to right, as the frame settles.
          .fromTo(q(`.${s.glint}`), { xPercent: -120, autoAlpha: 1 }, { xPercent: 330, duration: 2.2, ease: 'power2.inOut' }, 1.3)
          .set(q(`.${s.glint}`), { autoAlpha: 0 });

        let started = false;
        const play = () => { if (!started) { started = true; intro.play(); } };
        if (window.__aetherPreloaded) play();
        window.addEventListener(PRELOADER_EXIT, play);
        const failsafe = gsap.delayedCall(5, play);
        return () => {
          window.removeEventListener(PRELOADER_EXIT, play);
          failsafe.kill();
          document.documentElement.classList.remove('hero-ready');
        };
      });

      // Desktop: hold the frame, letters drift apart, the frame closes onto the slab line.
      mm.add(MQ.desktopMotion, () => {
        const q = gsap.utils.selector(root);
        gsap
          .timeline({
            scrollTrigger: {
              trigger: root.current, start: 'top top', end: '+=75%', scrub: 0.6, pin: true, anticipatePin: 1,
              onUpdate: (self) => glRef.current?.setScroll(self.progress),
            },
            defaults: { ease: 'none' },
          })
          // Only properties/elements the intro never animates, so scrub refreshes
          // cannot re-apply the pre-intro hidden state.
          .to(q(`.${s.char}`), { xPercent: (i: number) => (i - 2.5) * 38, duration: 0.5, ease: 'power1.in' }, 0)
          .to(q(`.${s.sideBlock}`), { yPercent: -30, autoAlpha: 0, duration: 0.4 }, 0)
          .to(q(`.${s.inner}`), { autoAlpha: 0, duration: 0.35 }, 0.15)
          .to(q(`.${s.media}`), { clipPath: 'inset(40.5% 0% 58.5% 0%)', duration: 1, ease: 'power2.in' }, 0.15)
          .to(q(`.${s.scrim}`), { autoAlpha: 0, duration: 0.5 }, 0.45);
      });

      // Desktop + fine pointer: lazy WebGL plate once the intro has settled.
      mm.add(DESKTOP_GL, () => {
        let disposed = false;
        let tick: ((t: number) => void) | null = null;
        let st: ScrollTrigger | null = null;
        const onPointer = (e: PointerEvent) => {
          glRef.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
        };
        const onResize = () => glRef.current?.resize();

        const boot = gsap.delayedCall(window.__aetherPreloaded ? 2.6 : 4.4, async () => {
          const img = root.current?.querySelector<HTMLImageElement>(`.${s.media} img`);
          const canvas = canvasRef.current;
          if (!img || !canvas) return;
          const { webglAvailable, glAllowed } = await import('@/gl/common');
          if (disposed || !webglAvailable() || !glAllowed('hero')) return;
          try { await img.decode(); } catch { return; }
          const { HeroGL: GL } = await import('@/gl/HeroGL');
          if (disposed) return;
          const gl = new GL(canvas, img);
          glRef.current = gl;
          gl.frame(0);
          const zoom = { z: 0 };
          gsap.to(canvas, { autoAlpha: 1, duration: 1.4, ease: 'power2.out' });
          gsap.to(zoom, { z: 0.035, duration: 2.4, ease: 'power3.inOut', onUpdate: () => gl.setZoom(zoom.z) });
          const frame = (t: number) => {
            if (!gl.frame(t)) { gsap.set(canvas, { autoAlpha: 0 }); gsap.ticker.remove(frame); }
          };
          tick = frame;
          st = ScrollTrigger.create({
            trigger: root.current, start: 'top bottom', end: 'bottom top',
            onToggle: (self) => { if (self.isActive) gsap.ticker.add(frame); else gsap.ticker.remove(frame); },
          });
          if (st.isActive) gsap.ticker.add(frame);
          window.addEventListener('pointermove', onPointer, { passive: true });
          window.addEventListener('resize', onResize);
        });

        return () => {
          disposed = true;
          boot.kill();
          if (tick) gsap.ticker.remove(tick);
          st?.kill();
          window.removeEventListener('pointermove', onPointer);
          window.removeEventListener('resize', onResize);
          glRef.current?.dispose();
          glRef.current = null;
          if (canvasRef.current) gsap.set(canvasRef.current, { autoAlpha: 0 });
        };
      });

      // Compact screens: no pin; a gentle parallax drift as the page moves on.
      mm.add(MQ.compactMotion, () => {
        const q = gsap.utils.selector(root);
        gsap.to(q(`.${s.media}`), {
          yPercent: 18,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="arrival" className={`theme-dark ${s.hero}`} aria-labelledby="arrival-title">
      <div className={s.media} aria-hidden={false}>
        <div className={s.aperture}>
          <ResponsivePicture
            asset={photos.H01}
            portrait={photos.H02}
            sizes="100vw"
            priority
            className={s.picture}
            position="57% 50%"
            portraitPosition="54% 50%"
          />
          <canvas ref={canvasRef} className={s.gl} aria-hidden="true" />
          <span className={s.glint} aria-hidden="true" />
        </div>
        <div className={s.scrim} aria-hidden="true" />
      </div>
      <span className={s.slab} aria-hidden="true" />

      <div className={`wrap ${s.inner}`}>
        <div className={s.copy}>
          <div className={s.titleBlock}>
            <p className={`label ${s.eyebrow}`} data-hero-hide data-hero-fade>
              Vesper Lake Residence
            </p>
            <h1 id="arrival-title" className={s.title}>
              <span className="sr-only">AETHER.</span>
              <span className={s.wordmark} aria-hidden="true" data-hero-hide>
                {LETTERS.map((letter, i) => (
                  <span className={s.charMask} key={i}>
                    <span className={s.char}>{letter}</span>
                  </span>
                ))}
              </span>
              <span className={s.tagline} data-hero-hide data-hero-fade>Beyond Living.</span>
            </h1>
          </div>
          <div className={s.sideBlock}>
            <p className={s.lead} data-hero-hide data-hero-fade>
              A single limestone slab, thirty metres long, held between the rock and the water.
            </p>
            <div className={s.actions} data-hero-hide data-hero-fade>
              <a className={`btn ${s.primary}`} href="#form-and-space" data-magnetic>
                <RollText>Explore the residence</RollText> <span className="arrow" aria-hidden="true">→</span>
              </a>
              <a className={`btn ${s.secondary}`} href="#private-viewing" data-magnetic><RollText>Request a private viewing</RollText></a>
            </div>
          </div>
        </div>

        <div className={s.meta} data-hero-hide data-hero-fade>
          <p className="label"><span className={s.metaNum}>01 / 07</span> The Arrival</p>
          <p className={`label ${s.metaCentre}`}>Golden hour · South shore · Fictional property</p>
          <a className={s.cue} href="#form-and-space">
            <span className="label">Scroll</span>
            <span className={s.cueLine} aria-hidden="true"><span className={s.cueDot} /></span>
          </a>
        </div>
      </div>
    </section>
  );
}
