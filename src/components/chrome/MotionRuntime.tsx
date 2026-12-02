'use client';

import { useEffect } from 'react';
import { ScrollTrigger } from '@/lib/gsap';

/**
 * Global motion housekeeping: re-measure every ScrollTrigger once web fonts
 * have swapped in (line breaks change section heights), and ignore the
 * mobile address-bar resize that would otherwise cause jumps while pinned.
 */
export function MotionRuntime() {
  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });
    let cancelled = false;
    document.fonts?.ready.then(() => { if (!cancelled) ScrollTrigger.refresh(); });
    return () => { cancelled = true; };
  }, []);
  return null;
}
