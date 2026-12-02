/**
 * Smooth-scroll bridge. Lenis is created once by <SmoothScroll/> (only when
 * the user accepts motion); everything else scrolls through these helpers so
 * anchors, scene buttons and the chapters menu work with or without Lenis.
 */
import type Lenis from 'lenis';

let instance: Lenis | null = null;
const velocityListeners = new Set<(v: number) => void>();

export const setLenis = (lenis: Lenis | null) => { instance = lenis; };
export const getLenis = () => instance;

export const HEADER_OFFSET = 64;

export function scrollToY(y: number, opts: { immediate?: boolean } = {}) {
  if (instance) instance.scrollTo(y, { immediate: opts.immediate, duration: opts.immediate ? 0 : 1.4 });
  else window.scrollTo({ top: y, behavior: opts.immediate ? 'auto' : 'smooth' });
}

export function scrollToElement(el: HTMLElement, opts: { immediate?: boolean } = {}) {
  const y = el.getBoundingClientRect().top + window.scrollY;
  scrollToY(y, opts);
}

let lastVelocity = 0;
export const getVelocity = () => lastVelocity;

export const onVelocity = (fn: (v: number) => void) => {
  velocityListeners.add(fn);
  return () => { velocityListeners.delete(fn); };
};
export const emitVelocity = (v: number) => { lastVelocity = v; velocityListeners.forEach((fn) => fn(v)); };

export const lockScroll = (locked: boolean) => {
  if (!instance) return;
  if (locked) instance.stop(); else instance.start();
};
