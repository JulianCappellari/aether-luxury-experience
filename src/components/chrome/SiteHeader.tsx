'use client';

import { useEffect, useRef, useState } from 'react';
import { chapters } from '@/content/chapters';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { lockScroll } from '@/lib/scroll';
import { SoundToggle } from '@/components/motion/SoundToggle';
import { RollText } from '@/components/motion/RollText';
import { photos, srcSet, type PhotoAsset } from '@/content/assets';
import styles from './SiteHeader.module.css';

/** One establishing frame per chapter for the menu preview (decorative). */
const chapterArt: PhotoAsset[] = [photos.H01, photos.A01, photos.I01, photos.L04, photos.M02, photos.A03, photos.C01];

export function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState(0);
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [preview, setPreview] = useState<number | null>(null);
  // Menu previews are fetched only once the reader reaches for the menu.
  const [armed, setArmed] = useState(false);

  // Reading progress: a horizon line that fills across the header.
  useGSAP(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (!CSS.supports('animation-timeline: scroll()')) gsap.set(progressRef.current, { scaleX: self.progress });
        setSolid(self.scroll() > window.innerHeight * 0.6);
        // Step aside while reading down; return as soon as the reader scrolls up.
        setHidden(self.direction === 1 && self.scroll() > window.innerHeight * 1.2);
      },
    });
    return () => st.kill();
  });

  // Current chapter: the section crossing the vertical centre of the viewport.
  useEffect(() => {
    const sections = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const index = sections.indexOf(entry.target as HTMLElement);
            if (index >= 0) setCurrent(index);
          }
        }
      },
      { rootMargin: '-50% 0px -50% 0px', threshold: 0 },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const openMenu = () => { setArmed(true); dialogRef.current?.showModal(); lockScroll(true); };
  const closeMenu = () => { dialogRef.current?.close(); lockScroll(false); setPreview(null); };
  const shown = preview ?? current;

  // Close when clicking the backdrop (outside the panel).
  const onDialogClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) closeMenu();
  };

  const chapter = chapters[current]!;

  return (
    <>
      <a className={styles.skip} href="#main">Skip to content</a>
      <header ref={headerRef} className={`${styles.header} ${solid ? styles.solid : ''} ${hidden ? styles.tucked : ''}`}>
        <div className={styles.bar}>
          <a className={styles.wordmark} href="#arrival" aria-label="AETHER, back to the start">AETHER</a>
          <p className={styles.current} aria-hidden="true">
            <span className={styles.currentNum}>{chapter.number}</span>
            <span className={styles.currentTitle}>{chapter.title}</span>
          </p>
          <div className={styles.actions}>
            <SoundToggle />
            <button type="button" className={styles.menuButton} onClick={openMenu} onPointerEnter={() => setArmed(true)} aria-haspopup="dialog">
              <span className={styles.menuIcon} aria-hidden="true" />
              Chapters
            </button>
            <a className={`btn btn--ghost ${styles.cta}`} href="#private-viewing" data-magnetic><RollText>Private viewing</RollText></a>
          </div>
        </div>
        <span className={styles.progressTrack} aria-hidden="true">
          <span ref={progressRef} className={styles.progress} />
        </span>
      </header>

      <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="chapters-title" onClick={onDialogClick} onClose={() => { lockScroll(false); setPreview(null); }} data-lenis-prevent>
        <div className={styles.preview} aria-hidden="true">
          {chapterArt.map((art, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- pre-optimised static renditions
            <img
              key={art.id}
              className={styles.previewImg}
              data-active={i === shown ? '' : undefined}
              src={art.webp[0]!.src}
              srcSet={srcSet(art)}
              sizes="(min-width: 1024px) 60vw, 1px"
              alt=""
              loading={armed ? 'eager' : 'lazy'}
              decoding="async"
            />
          ))}
          <p className={styles.previewTitle} key={shown}>
            <span className={styles.previewNum}>{chapters[shown]!.number}</span>
            {chapters[shown]!.title}
          </p>
        </div>
        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <h2 id="chapters-title" className="label">Chapters</h2>
            <button type="button" className={styles.close} onClick={closeMenu}>
              Close<span className="sr-only"> chapters</span>
            </button>
          </div>
          <nav aria-label="Chapters">
            <ol className={styles.chapterList}>
              {chapters.map((c, i) => (
                <li key={c.id}>
                  <a
                    href={`#${c.id}`}
                    onClick={closeMenu}
                    onPointerEnter={() => setPreview(i)}
                    onFocus={() => setPreview(i)}
                    aria-current={i === current ? 'location' : undefined}
                  >
                    <span className={styles.num}>{c.number}</span>
                    <span className={styles.title}>{c.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <p className={`fine-print ${styles.panelNote}`}>Vesper Lake Residence is fictional. Imagery and dimensions are illustrative.</p>
        </div>
      </dialog>
    </>
  );
}
