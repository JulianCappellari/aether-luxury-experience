'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { srcSet, largest } from '@/content/assets';
import { defaultLight, lightStates, type LightId, type LightState } from '@/content/light';
import type { LightGL } from '@/gl/LightGL';
import { Draggable, gsap, InertiaPlugin, MQ, Observer, prefersReducedMotion, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { scrollToY } from '@/lib/scroll';
import { play } from '@/lib/sound';
import s from './ArtOfLight.module.css';

const byId = (id: LightId): LightState => lightStates.find((l) => l.id === id)!;

const CLIP_FROM: Record<LightState['from'], string> = {
  right: 'inset(0% 0% 0% 100%)',
  left: 'inset(0% 100% 0% 0%)',
  top: 'inset(0% 0% 100% 0%)',
  bottom: 'inset(100% 0% 0% 0%)',
};

const PLAY_INTERVAL = 4600;
/** Desktop: the pinned scene walks the day in this order (a whole day, ending at the next dawn). */
const SEQUENCE: LightId[] = ['golden', 'blue', 'night', 'morning'];
const PLAY_L = 'M3 2L8.5 5.2V10.8L3 14Z';
const PLAY_R = 'M8.5 5.2L14 8L8.5 10.8Z';
const PAUSE_L = 'M3 2H7V14H3Z';
const PAUSE_R = 'M9 2H13V14H9Z';

/**
 * 04 · The Art of Light
 * Four separately produced light studies of the H01 frame (Codex S01,
 * mode "manual-cut"). A new state is revealed only after it has decoded,
 * as a wipe travelling in the direction its light comes from. If a file
 * fails, the previous shot stays and the failure is announced. Nothing is
 * tinted or cross-dissolved to fake intermediate hours.
 */
export function ArtOfLight() {
  const root = useRef<HTMLElement>(null);
  const layerRefs = useRef<Partial<Record<LightId, HTMLDivElement | null>>>({});
  const imgRefs = useRef<Partial<Record<LightId, HTMLImageElement | null>>>({});
  const edgeRef = useRef<HTMLSpanElement>(null);
  const sunRef = useRef<SVGGElement>(null);
  const layersRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<SVGGElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const busy = useRef(false);
  const pending = useRef<LightId | null>(null);
  const baseRef = useRef<LightId>(defaultLight);
  const selectedRef = useRef<LightId>(defaultLight);
  const sunT = useRef({ p: Math.min(1, (byId(defaultLight).sun ?? 1.06) / 1.06) });
  const arcRef = useRef<SVGPathElement>(null);
  const glCanvasRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<LightGL | null>(null);
  const playIconRef = useRef<SVGSVGElement>(null);
  const ctxRef = useRef<gsap.Context | null>(null);
  const pinRef = useRef<ScrollTrigger | null>(null);
  const driving = useRef(false);

  const [selected, setSelected] = useState<LightId>(defaultLight);
  const [base, setBase] = useState<LightId>(defaultLight);
  const [incoming, setIncoming] = useState<LightId | null>(null);
  const [warm, setWarm] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // One GSAP context for every tween this chapter creates; reverted on unmount.
  useEffect(() => {
    const ctx = gsap.context(() => {}, root);
    ctxRef.current = ctx;
    return () => { ctx.revert(); ctxRef.current = null; };
  }, []);
  const animate = useCallback((fn: () => void) => {
    if (ctxRef.current) ctxRef.current.add(fn); else fn();
  }, []);

  // WebGL light-front transition, loaded only once the chapter is near.
  useEffect(() => {
    if (!warm || prefersReducedMotion()) return;
    let disposed = false;
    (async () => {
      const { webglAvailable, glAllowed } = await import('@/gl/common');
      if (disposed || !webglAvailable() || !glAllowed('light') || !glCanvasRef.current) return;
      const { LightGL: GL } = await import('@/gl/LightGL');
      if (disposed || !glCanvasRef.current) return;
      glRef.current = new GL(glCanvasRef.current, [0.62, 0.5]);
    })();
    return () => { disposed = true; glRef.current?.dispose(); glRef.current = null; };
  }, [warm]);

  // The interface takes the colour of the hour while this chapter is on screen
  // (accents only: thread, cursor dot). Reading text never changes colour.
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(!!entry?.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const accent: Record<LightId, string> = { morning: '#D9C7A2', golden: '#D0B58A', blue: '#9FB2B8', night: '#E2B87A' };
    gsap.to(document.documentElement, { '--hour-accent': inView ? accent[selected] : '#D0B58A', duration: prefersReducedMotion() ? 0 : 0.9, ease: 'power2.out', overwrite: 'auto' });
  }, [selected, inView]);

  // Play / pause glyph morphs between a split triangle and two bars.
  useEffect(() => {
    const svg = playIconRef.current;
    if (!svg) return;
    const [l, r] = Array.from(svg.querySelectorAll('path'));
    const instant = prefersReducedMotion();
    const opts = { duration: instant ? 0 : 0.45, ease: 'power3.inOut' };
    gsap.to(l!, { morphSVG: playing ? PAUSE_L : PLAY_L, ...opts });
    gsap.to(r!, { morphSVG: playing ? PAUSE_R : PLAY_R, ...opts });
  }, [playing]);

  // Load the other three states only when the chapter is approaching.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) { setWarm(true); io.disconnect(); }
    }, { rootMargin: '900px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pause "Play the day" whenever the stage leaves the viewport.
  useEffect(() => {
    const el = root.current;
    if (!el || !playing) return;
    const io = new IntersectionObserver(([entry]) => { if (!entry?.isIntersecting) setPlaying(false); }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [playing]);

  /** The sun travels along the drawn arc (MotionPath); progress = t / 1.06. */
  const moveSun = useCallback((state: LightState, instant: boolean) => {
    const sun = sunRef.current;
    const glow = glowRef.current;
    const path = arcRef.current;
    if (!sun || !glow || !path) return;
    const target = Math.min(1, (state.sun ?? 1.06) / 1.06);
    const from = sunT.current.p;
    sunT.current.p = target;
    const glowOn = state.id === 'night' || state.id === 'blue' ? 1 : 0;
    const motionPath = { path, align: path, alignOrigin: [0.5, 0.5] as [number, number], start: from, end: target };
    gsap.killTweensOf(sun);
    if (instant) {
      gsap.set(sun, { motionPath: { ...motionPath, start: target }, opacity: state.sun === null ? 0 : 1 });
      gsap.set(glow, { opacity: glowOn });
      return;
    }
    animate(() => {
      gsap.to(sun, { motionPath, duration: 1.4, ease: 'power2.inOut' });
      gsap.to(sun, { opacity: state.sun === null ? 0 : 1, duration: 0.6, delay: state.sun === null ? 0.8 : 0 });
      gsap.to(glow, { opacity: glowOn, duration: 0.8 });
    });
  }, [animate]);

  const start = useCallback((id: LightId) => {
    if (busy.current) { pending.current = id; return; }
    if (id === baseRef.current) return;
    busy.current = true;
    setIncoming(id);
  }, []);

  const reveal = useCallback((id: LightId) => {
    const layer = layerRefs.current[id];
    const img = imgRefs.current[id];
    if (!layer || !img) { busy.current = false; setIncoming(null); return; }
    const state = byId(id);
    const finish = () => {
      baseRef.current = id;
      setBase(id);
      setIncoming(null);
      busy.current = false;
      const next = pending.current;
      pending.current = null;
      if (next && next !== id) start(next);
    };
    // Cut only once the file has actually decoded.
    if (img.loading === 'lazy') img.loading = 'eager';
    img
      .decode()
      .then(() => {
        const reduced = prefersReducedMotion();
        moveSun(state, reduced);
        if (reduced) { gsap.set(layer, { clipPath: 'inset(0% 0% 0% 0%)' }); finish(); return; }
        const gl = glRef.current;
        const fromImg = imgRefs.current[baseRef.current];
        const canvas = glCanvasRef.current;
        if (gl && !gl.lost && fromImg && canvas) {
          gsap.set(canvas, { autoAlpha: 1 });
          gl.transition(fromImg, img, state.from, 1.6)
            .then(() => {
              gsap.set(layer, { clipPath: 'inset(0% 0% 0% 0%)' });
              finish();
              requestAnimationFrame(() => requestAnimationFrame(() => gsap.set(canvas, { autoAlpha: 0 })));
            })
            .catch(() => { gsap.set(canvas, { autoAlpha: 0 }); gsap.set(layer, { clipPath: 'inset(0% 0% 0% 0%)' }); finish(); });
          return;
        }
        const edge = edgeRef.current;
        const vertical = state.from === 'left' || state.from === 'right';
        const edgeFrom = state.from === 'right' || state.from === 'bottom' ? '100%' : '0%';
        const edgeTo = edgeFrom === '100%' ? '0%' : '100%';
        animate(() => {
          if (edge) {
            gsap.set(edge, { autoAlpha: 1, attr: { 'data-axis': vertical ? 'x' : 'y' } });
            gsap.fromTo(edge, vertical ? { left: edgeFrom, top: 0 } : { top: edgeFrom, left: 0 },
              { ...(vertical ? { left: edgeTo } : { top: edgeTo }), duration: 0.95, ease: 'power2.inOut', onComplete: () => { gsap.set(edge, { autoAlpha: 0 }); } });
          }
          gsap.fromTo(layer, { clipPath: CLIP_FROM[state.from] }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, ease: 'power2.inOut', onComplete: finish });
        });
      })
      .catch(() => {
        setError(`The ${state.label.toLowerCase()} study could not be loaded. The previous light is still shown.`);
        setIncoming(null);
        selectedRef.current = baseRef.current;
        setSelected(baseRef.current);
        busy.current = false;
        pending.current = null;
      });
  }, [animate, moveSun, start]);

  // Once the incoming layer is mounted (clipped shut), run the reveal.
  useEffect(() => {
    if (incoming) reveal(incoming);
  }, [incoming, reveal]);

  /** Scroll the pinned scene to the middle of a state's segment (hand choices keep scroll and light in step). */
  const goToSegment = useCallback((id: LightId) => {
    const st = pinRef.current;
    if (!st) return;
    const i = SEQUENCE.indexOf(id);
    if (i < 0) return;
    driving.current = true;
    scrollToY(st.start + (st.end - st.start) * ((i + 0.5) / SEQUENCE.length));
    window.setTimeout(() => { driving.current = false; }, 1700);
  }, []);

  const select = useCallback((id: LightId, sync = true) => {
    if (sync) goToSegment(id);
    play(id === 'night' ? 'swell' : 'select');
    setError(null);
    selectedRef.current = id;
    setSelected(id);
    start(id);
  }, [start, goToSegment]);

  const selectRef = useRef(select);
  useEffect(() => { selectRef.current = select; }, [select]);

  // Play the day: user-started, pausable, stops off-screen or on manual choice.
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      const i = lightStates.findIndex((l) => l.id === selectedRef.current);
      select(lightStates[(i + 1) % lightStates.length]!.id);
    }, PLAY_INTERVAL);
    return () => window.clearInterval(timer);
  }, [playing, select]);

  // Desktop: pin the stage and let the scroll walk the day. Light states still change by the real
  // wipe between studies (never interpolated); scroll only decides which study is current.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.desktopMotion, () => {
        const stage = root.current?.querySelector<HTMLElement>(`.${s.stage}`);
        if (!stage) return;
        const st = ScrollTrigger.create({
          trigger: stage, start: 'top top', end: '+=320%', pin: true, anticipatePin: 1,
          onUpdate: (self) => {
            if (driving.current) return;
            const id = SEQUENCE[Math.min(SEQUENCE.length - 1, Math.floor(self.progress * SEQUENCE.length))]!;
            if (id !== selectedRef.current) { setPlaying(false); selectRef.current(id, false); }
          },
        });
        pinRef.current = st;
        return () => { st.kill(); pinRef.current = null; };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Initial sun position (no animation).
  useEffect(() => { moveSun(byId(defaultLight), true); }, [moveSun]);

  // Drag the sun along its arc; on release the fling velocity (InertiaPlugin)
  // biases which light study it settles on. Radios remain the keyboard path.
  useEffect(() => {
    const sun = sunRef.current;
    if (!sun || prefersReducedMotion()) return;
    const CX = 120, CY = 112, R = 96, MAX = 1.06 * Math.PI;
    const angleOf = (x: number, y: number) => {
      let a = Math.atan2(CY - y, x - CX);
      if (a < -Math.PI / 2) a += 2 * Math.PI;
      return Math.max(0, Math.min(MAX, a));
    };
    const stops = lightStates.map((l) => ({ id: l.id, p: Math.min(1, (l.sun ?? 1.06) / 1.06) }));
    const [drag] = Draggable.create(sun, {
      type: 'x,y',
      liveSnap: { points: (pt: { x: number; y: number }) => { const a = angleOf(pt.x, pt.y); return { x: CX + R * Math.cos(a), y: CY - R * Math.sin(a) }; } },
      onPress() { setPlaying(false); InertiaPlugin.track(sun, 'x'); gsap.killTweensOf(sun); },
      onDrag() { sunT.current.p = angleOf(this.x, this.y) / MAX; },
      onRelease() {
        const vx = InertiaPlugin.isTracking(sun, 'x') ? InertiaPlugin.getVelocity(sun, 'x') : 0;
        InertiaPlugin.untrack(sun, 'x');
        // The arc runs east (right) → west (left): leftward velocity moves later in the day.
        const projected = Math.max(0, Math.min(1, sunT.current.p - vx * 0.0009));
        const nearest = stops.reduce((best, st) => (Math.abs(st.p - projected) < Math.abs(best.p - projected) ? st : best), stops[0]!);
        selectRef.current(nearest.id);
      },
    });
    return () => { drag?.kill(); };
  }, []);

  // Swipe (touch or pointer drag) across the photograph to step through hours.
  useEffect(() => {
    const el = layersRef.current;
    if (!el) return;
    const step = (dir: 1 | -1) => {
      setPlaying(false);
      const i = lightStates.findIndex((l) => l.id === selectedRef.current);
      selectRef.current(lightStates[(i + dir + lightStates.length) % lightStates.length]!.id);
    };
    const obs = Observer.create({
      target: el, type: 'touch,pointer', dragMinimum: 12, tolerance: 60, lockAxis: true,
      onLeft: () => step(1), onRight: () => step(-1),
    });
    return () => obs.kill();
  }, []);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const i = lightStates.findIndex((l) => l.id === selected);
    let next = i;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (i + 1) % lightStates.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (i - 1 + lightStates.length) % lightStates.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = lightStates.length - 1;
    else return;
    event.preventDefault();
    setPlaying(false);
    const id = lightStates[next]!.id;
    select(id);
    buttonRefs.current[next]?.focus();
  };

  const current = byId(selected);

  return (
    <section ref={root} id="art-of-light" className={`theme-dark ${s.chapter}`} aria-labelledby="light-title">
      <div className={`wrap ${s.stage}`} data-scene>
        <div className={s.media}>
        <div ref={layersRef} className={s.layers} data-cursor="Swipe">
          {lightStates.map((state) => {
            const visible = state.id === base || state.id === incoming;
            return (
              <div
                key={state.id}
                ref={(el) => { layerRefs.current[state.id] = el; }}
                className={s.layer}
                data-state={state.id}
                data-role={state.id === incoming ? 'incoming' : state.id === base ? 'base' : 'idle'}
                style={{
                  visibility: visible ? 'visible' : 'hidden',
                  // Incoming layers mount clipped shut so nothing shows before decode.
                  clipPath: state.id === incoming ? CLIP_FROM[state.from] : undefined,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-optimised static renditions */}
                <img
                  ref={(el) => { imgRefs.current[state.id] = el; }}
                  src={largest(state.asset).src}
                  srcSet={srcSet(state.asset)}
                  sizes="100vw"
                  width={state.asset.width}
                  height={state.asset.height}
                  alt={visible && state.id === base ? `${state.label}: ${state.asset.alt}` : ''}
                  loading={warm ? 'eager' : 'lazy'}
                  decoding="async"
                />
              </div>
            );
          })}
          <span ref={edgeRef} className={s.edge} aria-hidden="true" />
          <canvas ref={glCanvasRef} className={s.gl} aria-hidden="true" />
        </div>
        <div className={s.selector} role="radiogroup" aria-label="Light study" onKeyDown={onKeyDown}>
          {lightStates.map((state, i) => (
            <button
              key={state.id}
              ref={(el) => { buttonRefs.current[i] = el; }}
              type="button"
              role="radio"
              aria-checked={selected === state.id}
              tabIndex={selected === state.id ? 0 : -1}
              className={s.option}
              onClick={() => { setPlaying(false); select(state.id); }}
            >
              <span className={s.optionThumb} aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element -- decorative 960px rendition, reused by the stage */}
                <img src={state.asset.webp[0]!.src} alt="" width={96} height={54} loading="lazy" decoding="async" />
              </span>
              <span className={s.optionText}>
                <span className={s.optionLabel}>{state.label}</span>
                <span className={s.optionHour}>{state.hour}</span>
              </span>
            </button>
          ))}
        </div>
        </div>

        <div className={s.panel}>
          <div className={s.copy}>
            <p className="label chapter-mark">04 — The Art of Light</p>
            <h2 id="light-title" className={`display ${s.title}`} data-split="carve">
              One frame, <em>four hours.</em>
            </h2>
            <div className={s.readout} aria-live="polite" aria-atomic="true">
              <p className={s.hour}>
                <span className={s.hourName}>{current.label}</span>
                <span className="label">{current.hour}</span>
              </p>
              <p className={s.description}>{current.description}</p>
            </div>
            {error && <p className={s.error} role="alert">{error}</p>}
          </div>

          <div className={s.controls}>
            <svg className={s.arc} viewBox="0 0 240 132" role="img" aria-label={current.sun === null ? 'Sun below the horizon; interior light only.' : current.sun > 1 ? 'Sun just below the western horizon.' : current.sun < 0.5 ? 'Sun low in the east.' : 'Sun low in the west.'}>
              <path
                ref={arcRef}
                className={s.arcPath}
                d="M216 112 A96 96 0 1 0 28.7 130"
                fill="none"
                stroke="rgb(243 235 223 / 0.35)"
                strokeDasharray="2 5"
              />
              <path d="M8 112 H232" stroke="rgb(243 235 223 / 0.55)" />
              <g ref={glowRef} opacity="0">
                <rect x="104" y="104" width="32" height="5" fill="#E9B86E" />
                <rect x="96" y="100" width="48" height="13" fill="#E9B86E" opacity=".18" />
              </g>
              <g ref={sunRef} className={s.sunHandle} data-cursor="Drag">
                <circle r="18" fill="transparent" />
                <circle r="11" fill="rgb(208 181 138 / 0.18)" />
                <circle r="7" fill="#D0B58A" />
              </g>
              <text x="232" y="129" textAnchor="end" fontSize="13" fill="rgb(243 235 223 / 0.8)">E</text>
              <text x="8" y="129" fontSize="13" fill="rgb(243 235 223 / 0.8)">W</text>
            </svg>

            <p className={`label ${s.scrollHint}`} aria-hidden="true">Scroll: the day moves with you</p>
            <button
              type="button"
              className={s.play}
              aria-pressed={playing}
              onClick={() => setPlaying((p) => !p)}
            >
              <svg ref={playIconRef} className={s.playIcon} viewBox="0 0 16 16" aria-hidden="true">
                <path d={PLAY_L} />
                <path d={PLAY_R} />
              </svg>
              {playing ? 'Pause the day' : 'Play the day'}
            </button>
          </div>
        </div>
      </div>

      <div className={`wrap ${s.note}`}>
        <p className="fine-print">
          <strong>About these images.</strong> Four separately produced light studies of the same composition. They change by
          cut and are not interpolated renders, so fine edges and reflections may differ slightly between states. Sun
          positions follow the residence&rsquo;s orientation: east is to the right when looking from the lake.
        </p>
      </div>
    </section>
  );
}
