/**
 * Single GSAP entry point. Plugins in use (all bundled free since GSAP 3.13,
 * standard GSAP licence — see docs/ENGINEERING.md):
 *  - ScrollTrigger: scroll-linked chapters, pins, scrub
 *  - SplitText:     masked line/char typography reveals
 *  - Flip:          card-to-detail transition in Crafted Details
 *  - DrawSVG:       elevation, plan and sun-arc line drawing
 *  - MorphSVG:      preloader line → residence silhouette, play/pause icon
 *  - MotionPath:    the sun travelling along its arc in The Art of Light
 *  - Draggable + InertiaPlugin: drag/fling the sun along the arc to pick an hour
 *  - Observer:      swipe the light frame to change hour (touch and pointer)
 *  - ScrambleText:  chapter marks decode as they enter
 *  - CustomEase:    the 'aether' signature ease used by text reveals
 * `useGSAP` scopes tweens/triggers to a context reverted on unmount.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { Observer } from 'gsap/Observer';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { CustomEase } from 'gsap/CustomEase';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(
  ScrollTrigger, SplitText, Flip, DrawSVGPlugin, MorphSVGPlugin, MotionPathPlugin,
  Draggable, InertiaPlugin, Observer, ScrambleTextPlugin, CustomEase, useGSAP,
);

/** Signature ease: a quick lift that settles long, like light along the slab. */
CustomEase.create('aether', 'M0,0 C0.12,0.62 0.2,0.94 0.42,0.985 0.62,1.01 0.8,1 1,1');
/** Long, slow settle for camera-like moves (dolly, zoom-through). */
CustomEase.create('aether-camera', 'M0,0 C0.33,0 0.12,1 1,1');
/** Quick, crisp response for micro-interactions. */
CustomEase.create('aether-snap', 'M0,0 C0.5,0 0.1,1 1,1');

export { gsap, ScrollTrigger, SplitText, Flip, Draggable, InertiaPlugin, Observer, useGSAP };

/** Media queries shared by every chapter's gsap.matchMedia(). */
export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  desktopMotion: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  compactMotion: '(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)',
  finePointer: '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
} as const;

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Shared eases so every chapter moves with the same character. */
export const EASE = {
  reveal: 'aether',
  cameraLong: 'aether-camera',
  snap: 'aether-snap',
  camera: 'power3.inOut',
  wipe: 'power2.inOut',
} as const;
