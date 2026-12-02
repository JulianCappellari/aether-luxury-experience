'use client';

import { useRef } from 'react';
import { gsap, MQ, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { onVelocity } from '@/lib/scroll';
import s from './SiteFooter.module.css';

const MARK = 'AETHER'.split('');

/**
 * Closing frame. With motion, the footer rises from beneath the last chapter
 * (content travels less than the page, so it seems to be uncovered), the
 * wordmark letters stand up one by one and their outline fills with
 * champagne as the page reaches its end.
 */
export function SiteFooter() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
        });
        tl.fromTo(q(`.${s.inner}`), { yPercent: -28 }, { yPercent: 0 }, 0)
          .fromTo(q(`.${s.letter}`), { yPercent: 70, rotateX: -70, autoAlpha: 0 }, { yPercent: 0, rotateX: 0, autoAlpha: 1, stagger: 0.06, duration: 0.5, ease: 'power3.out' }, 0.1)
          .fromTo(q(`.${s.letter}`), { backgroundSize: '100% 0%' }, { backgroundSize: '100% 100%', stagger: 0.05, duration: 0.4 }, 0.5);

        // Water reflection: turbulence drifts while the footer is on screen; scroll velocity swells the ripples.
        const turb = q('feTurbulence')[0];
        const disp = q('feDisplacementMap')[0];
        if (turb && disp && window.matchMedia('(min-width: 768px)').matches) {
          const drift = gsap.to(turb, { attr: { baseFrequency: '0.006 0.09' }, duration: 5, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true });
          const proxy = { s: 10 };
          const scale = gsap.quickTo(proxy, 's', { duration: 0.6, ease: 'power3', onUpdate: () => disp.setAttribute('scale', String(proxy.s)) });
          const off = onVelocity((v) => scale(10 + Math.min(40, Math.abs(v) * 1.4)));
          const st = ScrollTrigger.create({ trigger: root.current, start: 'top bottom', end: 'bottom top', onToggle: (self) => { if (self.isActive) drift.play(); else drift.pause(); } });
          return () => { off(); st.kill(); drift.kill(); };
        }
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <footer ref={root} className={`theme-dark ${s.footer}`}>
      <div className={`wrap ${s.inner}`}>
        <p className={s.mark} aria-hidden="true">
          {MARK.map((l, i) => <span key={i} className={s.letter}>{l}</span>)}
        </p>
        <p className={s.reflection} aria-hidden="true">
          {MARK.map((l, i) => <span key={i}>{l}</span>)}
        </p>
        <svg className={s.filter} width="0" height="0" aria-hidden="true" focusable="false">
          <filter id="aether-ripple" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.004 0.06" numOctaves="2" seed="4" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
        <div className={s.cols}>
          <p className={s.tagline}>Beyond Living.</p>
          <p className="fine-print">
            Vesper Lake Residence is a fictional property on an imaginary lake. Imagery is synthetic and was produced for this
            concept; plans, dimensions and availability are illustrative.
          </p>
          <ul className={s.links}>
            <li><a className="u-link" href="/privacy/">Privacy notice</a></li>
            <li><a href="#arrival">Back to the start</a></li>
          </ul>
        </div>
        <p className={`fine-print ${s.legal}`}>
          A portfolio demonstration of cinematic web development. No cookies, analytics or third-party requests.
        </p>
      </div>
    </footer>
  );
}
