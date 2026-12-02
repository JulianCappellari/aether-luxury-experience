'use client';

import { gsap, MQ, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { onVelocity } from '@/lib/scroll';

/**
 * Page-wide scroll language, declared with data attributes:
 *  - [data-curtain]  chapter rises like a card: rounded top corners and side
 *                    insets close to a full-bleed edge as it reaches the top.
 *  - [data-skew]     framed photographs lean slightly with scroll velocity
 *                    (Lenis), then settle — the feeling of weight in motion.
 *  - [data-count]    figures count up from zero once, keeping their units.
 *  - [data-num]      giant outlined chapter numeral (CSS ::after) drifts in parallax.
 * All decorative; nothing is created without motion consent, so reduced
 * motion and no-JS keep the static page.
 */
export function ScrollEffects() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add({ desktop: '(min-width: 768px)', motion: MQ.motion }, (ctx) => {
      if (!ctx.conditions?.motion) return;
      const wide = ctx.conditions.desktop;
      const r = wide ? 40 : 22;
      const side = wide ? 3.2 : 2.4;

      gsap.utils.toArray<HTMLElement>('[data-curtain]').forEach((el) => {
        gsap.fromTo(el,
          { clipPath: `inset(0% ${side}% 0% ${side}% round ${r}px ${r}px 0px 0px)` },
          {
            clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 12%', scrub: true },
          });
      });

      // Velocity skew: one quickTo per frame, eased back to rest when scrolling stops.
      const frames = gsap.utils.toArray<HTMLElement>('[data-skew]');
      const setters = frames.map((el) => gsap.quickTo(el, 'skewY', { duration: 0.55, ease: 'power3' }));
      let rest: gsap.core.Tween | null = null;
      const off = onVelocity((v) => {
        const angle = gsap.utils.clamp(-2.4, 2.4, v * 0.09);
        setters.forEach((set, i) => set(frames[i]!.dataset.lensOn ? 0 : angle));
        rest?.kill();
        rest = gsap.delayedCall(0.12, () => setters.forEach((set) => set(0)));
      });

      // Giant outlined chapter numerals drift slower than the page.
      gsap.utils.toArray<HTMLElement>('[data-num]').forEach((el) => {
        const travel = wide ? 60 : 20;
        gsap.fromTo(el, { '--num-y': `${travel}px` }, {
          '--num-y': `${-travel}px`, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });

      // Counters.
      gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
        const text = el.textContent ?? '';
        const state = { p: 0 };
        const render = () => {
          el.textContent = text.replace(/\d+(?:\.\d+)?/g, (m) => {
            const decimals = m.includes('.') ? m.split('.')[1]!.length : 0;
            return (parseFloat(m) * state.p).toFixed(decimals);
          });
        };
        // Started from onEnter (not as a scrollTrigger-owned tween): the text is
        // restored exactly when it finishes, and a later refresh() cannot rewind it.
        ScrollTrigger.create({
          trigger: el, start: 'top 88%', once: true,
          onEnter: () => {
            gsap.to(state, { p: 1, duration: 1.8, ease: 'power3.out', onUpdate: render, onComplete: () => { el.textContent = text; } });
          },
        });
      });

      ScrollTrigger.refresh();
      return () => { off(); rest?.kill(); frames.forEach((f) => gsap.set(f, { skewY: 0 })); };
    });

    return () => mm.revert();
  });
  return null;
}
