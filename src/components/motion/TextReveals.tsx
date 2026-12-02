'use client';

import { gsap, MQ, ScrollTrigger, SplitText, useGSAP } from '@/lib/gsap';

type Voice = 'lines' | 'chars' | 'carve' | 'focus';

/**
 * Typography choreography for every element marked `data-split`:
 *  - "lines": masked line reveal (titles, leads)
 *  - "chars": masked character cascade (short display words)
 *  - "carve": letters tip up from the baseline in 3D (hero-scale titles);
 *             italics land a beat later, like a second take
 *  - "focus": words pull into focus from a soft blur (leads, quotes)
 * SplitText keeps an aria-label with the original text and re-splits on
 * resize/font load (autoSplit). Without JS or with reduced motion the text is
 * simply there.
 */
export function TextReveals() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const splits: SplitText[] = [];
      const trigger = (el: HTMLElement, start = 'top 88%') => ({ trigger: el, start, once: true });

      gsap.utils.toArray<HTMLElement>('[data-split]').forEach((el) => {
        const voice = (el.dataset.split ?? 'lines') as Voice;
        const mask = voice === 'lines' || voice === 'chars';
        const type = voice === 'chars' ? 'lines,chars' : voice === 'carve' ? 'words,chars' : voice === 'focus' ? 'words' : 'lines';
        const split = SplitText.create(el, {
          type,
          mask: mask ? (voice === 'chars' ? 'chars' : 'lines') : undefined,
          autoSplit: true,
          // Headings get an aria-label with the full text; paragraphs stay plain text.
          aria: /^H[1-6]$/.test(el.tagName) ? 'auto' : 'none',
          linesClass: 'split-line',
          onSplit(self) {
            if (voice === 'carve') {
              gsap.set(el, { perspective: 900 });
              return gsap.from(self.chars, {
                rotateX: -95, yPercent: 40, autoAlpha: 0, transformOrigin: '50% 100% -0.3em',
                duration: 1.2, stagger: 0.04, ease: 'aether',
                scrollTrigger: trigger(el),
              });
            }
            if (voice === 'focus') {
              return gsap.from(self.words, {
                autoAlpha: 0.15, y: '0.2em', filter: 'blur(8px)',
                duration: 1.1, stagger: 0.025, ease: 'aether',
                clearProps: 'filter',
                scrollTrigger: trigger(el, 'top 90%'),
              });
            }
            const targets = voice === 'chars' ? self.chars : self.lines;
            return gsap.from(targets, {
              yPercent: 115,
              rotate: voice === 'chars' ? 4 : 0,
              duration: voice === 'chars' ? 1.0 : 1.25,
              stagger: voice === 'chars' ? 0.025 : 0.1,
              ease: 'aether',
              scrollTrigger: trigger(el),
            });
          },
        });
        splits.push(split);
      });
      gsap.utils.toArray<HTMLElement>('.chapter-mark').forEach((el) => {
        const text = el.textContent ?? '';
        gsap.to(el, {
          scrambleText: { text, chars: 'AETHR0123456789—', speed: 0.5, revealDelay: 0.25 },
          duration: 1.2,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      });
      ScrollTrigger.refresh();
      return () => splits.forEach((sp) => sp.revert());
    });
    return () => mm.revert();
  });
  return null;
}
