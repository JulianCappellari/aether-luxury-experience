'use client';

import { useEffect, useRef, useState } from 'react';
import type { Howl as HowlType } from 'howler';
import { ScrollTrigger } from '@/lib/gsap';
import { play, setSoundEnabled } from '@/lib/sound';
import s from './SoundToggle.module.css';

const SRC = ['/assets/aether/audio/lake-ambience.webm', '/assets/aether/audio/lake-ambience.mp3'];
const VOLUME = 0.55;
/** Chapters heard "from inside": the ambience is low-passed behind glass. */
const INSIDE = ['beyond-the-walls', 'crafted-details'];

/**
 * Optional ambience (wind and water synthesised with FFmpeg, see
 * production/aether/audio). Off by default, never autoplays, loads Howler
 * and the 235 KB file only on the first click. Inside the house a Web Audio
 * low-pass filter muffles it; it fades out when the tab is hidden.
 */
export function SoundToggle() {
  const [on, setOn] = useState(false);
  const howl = useRef<HowlType | null>(null);
  const filter = useRef<BiquadFilterNode | null>(null);

  const ensure = async () => {
    if (howl.current) return howl.current;
    const { Howl, Howler } = await import('howler');
    const h = new Howl({ src: SRC, loop: true, volume: 0, html5: false });
    // Insert a low-pass between Howler's master gain and the speakers.
    const ctx = Howler.ctx;
    if (ctx && Howler.masterGain) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 18000;
      Howler.masterGain.disconnect();
      Howler.masterGain.connect(f);
      f.connect(ctx.destination);
      filter.current = f;
    }
    howl.current = h;
    return h;
  };

  const toggle = async () => {
    const next = !on;
    setOn(next);
    setSoundEnabled(next);
    if (next) setTimeout(() => play('select'), 400);
    const h = await ensure();
    if (next) {
      if (!h.playing()) h.play();
      h.fade(h.volume(), VOLUME, 1600);
    } else {
      h.fade(h.volume(), 0, 900);
      h.once('fade', () => { if (h.volume() === 0) h.pause(); });
    }
  };

  // Muffle inside the house.
  useEffect(() => {
    if (!on) return;
    const triggers = INSIDE.map((id) => document.getElementById(id)).filter(Boolean).map((el) =>
      ScrollTrigger.create({
        trigger: el, start: 'top 55%', end: 'bottom 45%',
        onToggle: (self) => {
          const f = filter.current;
          if (!f) return;
          const t = f.context.currentTime;
          f.frequency.cancelScheduledValues(t);
          f.frequency.setTargetAtTime(self.isActive ? 650 : 18000, t, 0.35);
        },
      }),
    );
    return () => triggers.forEach((t) => t.kill());
  }, [on]);

  // Soft tick when the pointer reaches a control (sound on only).
  useEffect(() => {
    if (!on) return;
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if ((e.target as Element | null)?.closest('a.btn, button.btn, [role="radio"], [aria-pressed]')) play('tick');
    };
    document.addEventListener('pointerover', onOver, { passive: true });
    return () => document.removeEventListener('pointerover', onOver);
  }, [on]);

  // Fade out when the page is hidden; back in when visible again.
  useEffect(() => {
    if (!on) return;
    const onVis = () => {
      const h = howl.current;
      if (!h) return;
      h.fade(h.volume(), document.hidden ? 0 : VOLUME, 600);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [on]);

  useEffect(() => () => { howl.current?.unload(); }, []);

  return (
    <button type="button" className={s.toggle} aria-pressed={on} onClick={toggle} data-playing={on ? '' : undefined}>
      <span className={s.bars} aria-hidden="true"><i /><i /><i /><i /></span>
      <span className={s.text}>Sound</span>
      <span className="sr-only">{on ? ': ambient lake sound on' : ': ambient lake sound off'}</span>
    </button>
  );
}
