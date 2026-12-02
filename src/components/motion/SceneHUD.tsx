'use client';

import { useEffect, useRef } from 'react';
import { chapters } from '@/content/chapters';
import { gsap } from '@/lib/gsap';
import s from './SceneHUD.module.css';

const FPS = 24;
const RUNTIME_SECONDS = 4 * 60;
const pad = (n: number, w = 2) => String(n).padStart(w, '0');

/** Fictional film runtime: scroll progress shown as an HH:MM:SS:FF timecode. */
export function SceneHUD() {
  const code = useRef<HTMLSpanElement>(null);
  const name = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1280px) and (prefers-reduced-motion: no-preference)');
    const codeEl = code.current;
    const nameEl = name.current;
    if (!mq.matches || !codeEl || !nameEl) return;
    let raf = 0;
    let lastFrame = -1;
    let lastChapter = -1;
    const sections = chapters.map((c) => document.getElementById(c.id));

    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const frame = Math.floor(p * RUNTIME_SECONDS * FPS);
      if (frame !== lastFrame) {
        lastFrame = frame;
        const secs = Math.floor(frame / FPS);
        codeEl.textContent = `00:${pad(Math.floor(secs / 60))}:${pad(secs % 60)}:${pad(frame % FPS)}`;
      }
      let idx = 0;
      sections.forEach((sec, i) => { if (sec && sec.getBoundingClientRect().top <= window.innerHeight * 0.5) idx = i; });
      if (idx !== lastChapter) {
        lastChapter = idx;
        const c = chapters[idx]!;
        const text = `${c.number} / 07 · ${c.title.toUpperCase()}`;
        gsap.to(nameEl, { scrambleText: { text, chars: 'AETHR0123456789', speed: 0.8 }, duration: 0.6, ease: 'none', overwrite: true });
      }
    };
    const request = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    return () => {
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      if (raf) cancelAnimationFrame(raf);
      gsap.killTweensOf(nameEl);
    };
  }, []);

  return (
    <p className={s.hud} aria-hidden="true">
      <span ref={name}>01 / 07 · THE ARRIVAL</span>
      <span ref={code} className={s.code}>00:00:00:00</span>
    </p>
  );
}
