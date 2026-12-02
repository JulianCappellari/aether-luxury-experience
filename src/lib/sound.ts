/**
 * Interface sound design (opt-in). The sprite (production/aether/audio/
 * make-ui-sprite.sh) is fetched only after the visitor turns sound on, and
 * every cue is a no-op while sound is off or reduced motion is requested.
 */
import type { Howl as HowlType } from 'howler';

export type Cue = 'tick' | 'select' | 'whoosh' | 'swell' | 'lights';

const SPRITE: Record<Cue, [number, number]> = {
  tick: [0, 60],
  select: [200, 200],
  whoosh: [500, 700],
  swell: [1400, 1900],
  lights: [3500, 1300],
};
const SRC = ['/assets/aether/audio/ui-sprite.webm', '/assets/aether/audio/ui-sprite.mp3'];

let enabled = false;
let howl: HowlType | null = null;
let loading: Promise<HowlType> | null = null;
let lastTick = 0;

const load = async () => {
  if (howl) return howl;
  loading ??= import('howler').then(({ Howl }) => {
    howl = new Howl({ src: SRC, sprite: SPRITE, volume: 0.35, preload: true });
    return howl;
  });
  return loading;
};

export const setSoundEnabled = (on: boolean) => {
  enabled = on;
  if (on) void load();
};

export const play = (cue: Cue) => {
  if (!enabled || typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (cue === 'tick') {
    const now = performance.now();
    if (now - lastTick < 90) return;
    lastTick = now;
  }
  void load().then((h) => h.play(cue));
};
