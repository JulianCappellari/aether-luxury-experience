'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { photos, type PhotoAsset } from '@/content/assets';
import { ResponsivePicture } from '@/components/media/ResponsivePicture';
import { Flip, gsap, MQ, useGSAP } from '@/lib/gsap';
import { lockScroll } from '@/lib/scroll';
import s from './CraftedDetails.module.css';

interface Material {
  id: string;
  numeral: string;
  name: string;
  text: string;
  specs: [string, string][];
  asset: PhotoAsset;
  /** Reveal follows the dominant line of the material. */
  reveal: { from: string; note: string };
}

const materials: Material[] = [
  {
    id: 'stone', numeral: 'i', name: 'Limestone & patinated bronze', asset: photos.M01,
    text: 'A porous limestone threshold meets a blackened-bronze mullion: rough against smooth, warm against dark, joined without a visible fixing.',
    specs: [['Stone', 'Warm grey limestone, honed, open pores'], ['Metal', 'Blackened bronze, matte patina']],
    reveal: { from: 'inset(50% 0% 50% 0%)', note: 'horizontal joint' },
  },
  {
    id: 'walnut', numeral: 'ii', name: 'Smoked walnut', asset: photos.M02,
    text: 'Vertical grain on the suite’s slatted cladding. Light falls between the boards and draws the rhythm of the wing.',
    specs: [['Timber', 'Smoked walnut, vertical grain'], ['Use', 'Suite cladding and kitchen island']],
    reveal: { from: 'inset(0% 50% 0% 50%)', note: 'vertical slat' },
  },
  {
    id: 'water', numeral: 'iii', name: 'The infinity edge', asset: photos.M03,
    text: 'Water crosses a thin limestone lip and disappears toward the lake. The pool ends; the horizon does not.',
    specs: [['Edge', 'Limestone lip, south-facing'], ['Water', 'Green-grey over a stone floor']],
    reveal: { from: 'inset(100% 0% 0% 0%)', note: 'rising water line' },
  },
];

/**
 * 05 · Crafted Details
 * Desktop with motion: the chapter pins and the macros travel horizontally,
 * like walking along the façade at the distance of a hand. Each frame opens
 * along the line that defines its material (joint, slat, water line) and the
 * photograph drifts inside its mask. Selecting a macro opens a full-screen
 * viewer with a GSAP Flip card-to-detail transition (and back).
 * Compact, reduced motion or no JS: the same panels stacked vertically.
 */
export function CraftedDetails() {
  const root = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.desktopMotion, () => {
        const q = gsap.utils.selector(root);
        const track = q(`.${s.track}`)[0]!;
        const distance = () => track.scrollWidth - window.innerWidth;
        const travel = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: q(`.${s.pin}`)[0],
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            // Transform pinning: no fixed/static toggle, so no layout shift (CLS) on entry/exit.
            pinType: 'transform',
            scrub: 0.8,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
        materials.forEach((m) => {
          const frame = q(`[data-material="${m.id}"] .${s.frame}`)[0]!;
          const img = q(`[data-material="${m.id}"] .${s.frame} img`)[0]!;
          gsap.fromTo(frame, { clipPath: m.reveal.from }, {
            clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut',
            scrollTrigger: { trigger: frame, containerAnimation: travel, start: 'left 95%', end: 'left 45%', scrub: 0.5 },
          });
          gsap.fromTo(img, { xPercent: -7 }, {
            xPercent: 7, ease: 'none',
            scrollTrigger: { trigger: frame, containerAnimation: travel, start: 'left right', end: 'right left', scrub: true },
          });
          // Translation only: text keeps full contrast at every frame.
          gsap.fromTo(q(`[data-material="${m.id}"] .${s.caption} > *`), { x: 90 }, {
            x: 0, stagger: 0.06, ease: 'power2.out',
            scrollTrigger: { trigger: frame, containerAnimation: travel, start: 'left 70%', end: 'left 35%', scrub: 0.5 },
          });
        });
        gsap.fromTo(q(`.${s.outroWord}`), { yPercent: 110 }, {
          yPercent: 0, stagger: 0.12, ease: 'expo.out',
          scrollTrigger: { trigger: q(`.${s.outro}`)[0], containerAnimation: travel, start: 'left 85%', end: 'left 35%', scrub: 0.6 },
        });
      });

      mm.add(MQ.compactMotion, () => {
        const q = gsap.utils.selector(root);
        materials.forEach((m) => {
          const frame = q(`[data-material="${m.id}"] .${s.frame}`)[0]!;
          gsap.fromTo(frame, { clipPath: m.reveal.from }, {
            clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut',
            scrollTrigger: { trigger: frame, start: 'top 88%', end: 'top 40%', scrub: 0.5 },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const openViewer = (index: number, button: HTMLButtonElement) => {
    openerRef.current = button;
    const frame = button.querySelector(`.${s.frame}`);
    flipState.current = frame && !reduced() ? Flip.getState(frame) : null;
    setOpen(index);
  };

  // After React renders the viewer: show the dialog and fly the frame in.
  useLayoutEffect(() => {
    if (open === null) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector<HTMLButtonElement>('[data-close]')?.focus();
    lockScroll(true);
    const target = dialog.querySelector(`.${s.viewerFrame}`);
    const state = flipState.current;
    const source = openerRef.current?.querySelector(`.${s.frame}`);
    if (state && target) {
      gsap.set(source ?? [], { autoAlpha: 0 });
      Flip.from(state, { targets: target, duration: 1.1, ease: 'expo.inOut', absolute: true, scale: false });
      gsap.fromTo(dialog.querySelectorAll(`.${s.viewerText} > *`), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.07, delay: 0.45, ease: 'power3.out' });
    }
  }, [open]);

  const closeViewer = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const target = dialog.querySelector(`.${s.viewerFrame}`);
    const source = openerRef.current?.querySelector<HTMLElement>(`.${s.frame}`);
    const finish = () => {
      if (dialog.open) dialog.close();
      lockScroll(false);
      setOpen(null);
      openerRef.current?.focus({ preventScroll: true });
    };
    if (!target || !source || reduced()) { if (source) gsap.set(source, { autoAlpha: 1 }); finish(); return; }
    const state = Flip.getState(target);
    finish();
    gsap.set(source, { autoAlpha: 1 });
    Flip.from(state, { targets: source, duration: 0.9, ease: 'expo.inOut', absolute: true, scale: false, zIndex: 50 });
  };

  // Loupe (fine pointer, motion allowed): a 2.2x circular lens follows the cursor over each macro.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.finePointer, () => {
        const cleanups: (() => void)[] = [];
        gsap.utils.toArray<HTMLElement>(`.${s.frameButton}`).forEach((btn, i) => {
          const frame = btn.querySelector<HTMLElement>('.frame');
          const asset = materials[i]?.asset;
          if (!frame || !asset) return;
          const lens = document.createElement('span');
          lens.className = s.loupe!;
          lens.setAttribute('aria-hidden', 'true');
          lens.style.backgroundImage = `url(${asset.webp[asset.webp.length - 1]!.src})`;
          frame.appendChild(lens);
          const x = gsap.quickTo(lens, 'x', { duration: 0.25, ease: 'power3' });
          const y = gsap.quickTo(lens, 'y', { duration: 0.25, ease: 'power3' });
          const ZOOM = 2.2;
          const move = (e: PointerEvent) => {
            const r = frame.getBoundingClientRect();
            const px = e.clientX - r.left;
            const py = e.clientY - r.top;
            x(px); y(py);
            lens.style.backgroundSize = `${r.width * ZOOM}px ${r.height * ZOOM}px`;
            lens.style.backgroundPosition = `${-(px * ZOOM - 80)}px ${-(py * ZOOM - 80)}px`;
          };
          const enter = () => gsap.to(lens, { scale: 1, autoAlpha: 1, duration: 0.45, ease: 'aether-snap' });
          const leave = () => gsap.to(lens, { scale: 0.4, autoAlpha: 0, duration: 0.3, ease: 'power2.in' });
          gsap.set(lens, { scale: 0.4, autoAlpha: 0 });
          btn.addEventListener('pointermove', move);
          btn.addEventListener('pointerenter', enter);
          btn.addEventListener('pointerleave', leave);
          cleanups.push(() => {
            btn.removeEventListener('pointermove', move);
            btn.removeEventListener('pointerenter', enter);
            btn.removeEventListener('pointerleave', leave);
            lens.remove();
          });
        });
        return () => cleanups.forEach((c) => c());
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const current = open === null ? null : materials[open]!;

  return (
    <section ref={root} id="crafted-details" className={`theme-paper ${s.chapter}`} data-curtain aria-labelledby="details-title">
      <div className={s.pin}>
        <div className={s.track}>
          <header className={s.intro}>
            <p className="label chapter-mark" data-num="05">05 — Crafted Details</p>
            <h2 id="details-title" className={`display ${s.title}`} data-split="lines">
              Read at the distance <em>of a hand.</em>
            </h2>
            <p className={`lead ${s.lead}`} data-split="focus">
              Three materials carry the whole house: the stone that holds it, the timber that warms it and the water that
              lets it go.
            </p>
            <p className={`label ${s.hint}`} aria-hidden="true">Scroll to walk the façade <span>→</span></p>
          </header>

          {materials.map((m, i) => (
            <article key={m.id} className={s.panel} data-material={m.id} aria-labelledby={`material-${m.id}`}>
              <button
                type="button"
                className={s.frameButton}
                data-cursor="View"
                onClick={(e) => openViewer(i, e.currentTarget)}
                aria-haspopup="dialog"
              >
                <span className="sr-only">View {m.name} in detail</span>
                <span className={`frame ${s.frame}`} data-flip-id={`material-${m.id}`}>
                  <ResponsivePicture asset={m.asset} sizes="(min-width: 1024px) 60vh, 92vw" />
                </span>
              </button>
              <div className={s.caption}>
                <span className={s.numeral} aria-hidden="true">{m.numeral}</span>
                <h3 id={`material-${m.id}`} className={s.name}>{m.name}</h3>
                <p className={s.text}>{m.text}</p>
                <dl className={s.specs}>
                  {m.specs.map(([term, value]) => (
                    <div key={term}>
                      <dt className="label">{term}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          ))}

          <div className={s.outro} aria-hidden="true">
            {['Stone.', 'Timber.', 'Water.'].map((w) => (
              <span key={w} className={s.outroMask}><span className={s.outroWord}>{w}</span></span>
            ))}
          </div>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className={s.viewer}
        aria-labelledby="viewer-title"
        onCancel={(e) => { e.preventDefault(); closeViewer(); }}
        onClick={(e) => { if (e.target === dialogRef.current) closeViewer(); }}
        data-lenis-prevent
      >
        {current && (
          <div className={s.viewerInner}>
            <div className={`frame ${s.viewerFrame}`} data-flip-id={`material-${current.id}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- full-resolution macro, already optimised */}
              <img src={current.asset.webp[current.asset.webp.length - 1]!.src} alt={current.asset.alt} width={current.asset.width} height={current.asset.height} />
            </div>
            <div className={s.viewerText}>
              <p className="label chapter-mark">Material {current.numeral}</p>
              <h3 id="viewer-title" className={s.viewerTitle}>{current.name}</h3>
              <p className={s.viewerBody}>{current.text}</p>
              <dl className={s.specs}>
                {current.specs.map(([term, value]) => (
                  <div key={term}>
                    <dt className="label">{term}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <button type="button" className="btn btn--solid" onClick={closeViewer} data-close data-magnetic>
                Close detail
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
