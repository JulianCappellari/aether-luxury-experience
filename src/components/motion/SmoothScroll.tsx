'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { emitVelocity, scrollToElement, setLenis } from '@/lib/scroll';

/**
 * Lenis smooth scrolling driven by GSAP's ticker (one RAF loop for both).
 * Not created under prefers-reduced-motion; touch keeps native scrolling
 * (syncTouch off). In-page anchors are routed through Lenis and focus moves
 * to the target so keyboard and screen-reader users land where they expect.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    const start = () => {
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true, syncTouch: false, anchors: false });
      setLenis(lenis);
      lenis.on('scroll', (l: Lenis) => { ScrollTrigger.update(); emitVelocity(l.velocity); });
      tick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      document.documentElement.classList.add('lenis-on');
    };
    const stop = () => {
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
      setLenis(null);
      gsap.ticker.lagSmoothing(500, 33);
      document.documentElement.classList.remove('lenis-on');
    };

    if (!reduce.matches) start();
    const onChange = () => { if (reduce.matches) stop(); else if (!lenis) start(); };
    reduce.addEventListener('change', onChange);

    // Route same-page anchors through the scroll bridge and move focus.
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as Element | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!link) return;
      const id = decodeURIComponent(link.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      event.preventDefault();
      scrollToElement(target, { immediate: reduce.matches });
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      history.replaceState(null, '', `#${id}`);
    };
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('click', onClick);
      reduce.removeEventListener('change', onChange);
      stop();
    };
  }, []);

  return null;
}
