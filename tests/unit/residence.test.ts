import { describe, expect, it } from 'vitest';
import { PLAN, planPercent, toPlan, zones, elevationBands } from '@/content/residence';
import { lightStates, defaultLight, lightMode, sunPoint } from '@/content/light';

describe('plan geometry (bible + D01/D03 contract)', () => {
  it('uses the D01 viewBox, origin and scale', () => {
    expect(PLAN.viewBox).toEqual({ width: 900, height: 640 });
    expect(PLAN.origin).toEqual({ x: 90, y: 124 });
    expect(PLAN.pxPerMeter).toBe(24);
  });

  it('maps the 30 × 10 m envelope onto the drawn plan', () => {
    expect(toPlan({ x: 0, y: 0, w: 30, h: 10 })).toEqual({ x: 90, y: 124, width: 720, height: 240 });
  });

  it.each(zones)('hotspot $id lies inside its zone rectangle', (z) => {
    const r = toPlan(z.rect);
    expect(z.point[0]).toBeGreaterThanOrEqual(r.x);
    expect(z.point[0]).toBeLessThanOrEqual(r.x + r.width);
    expect(z.point[1]).toBeGreaterThanOrEqual(r.y);
    expect(z.point[1]).toBeLessThanOrEqual(r.y + r.height);
  });

  it('areas match the architecture bible', () => {
    const areas = Object.fromEntries(zones.map((z) => [z.id, z.area]));
    expect(areas).toEqual({ suite: 80, living: 49, kitchen: 49, terrace: 150, pool: 63 });
  });

  it('converts hotspot points to percentages of the drawn box', () => {
    expect(planPercent([450, 320])).toEqual({ left: 50, top: 50 });
    for (const z of zones) {
      const p = planPercent(z.point);
      expect(p.left).toBeGreaterThan(0); expect(p.left).toBeLessThan(100);
      expect(p.top).toBeGreaterThan(0); expect(p.top).toBeLessThan(100);
    }
  });

  it('elevation bands sum to the 30 m façade (8 / 14 / 8)', () => {
    expect(elevationBands.map((b) => b.span)).toEqual([8, 14, 8]);
    expect(elevationBands.reduce((s, b) => s + b.span, 0)).toBe(30);
  });
});

describe('light study (S01)', () => {
  it('keeps the manual-cut contract with golden hour as default', () => {
    expect(lightMode).toBe('manual-cut');
    expect(defaultLight).toBe('golden');
    expect(lightStates.map((l) => l.id)).toEqual(['morning', 'golden', 'blue', 'night']);
  });

  it('golden hour reuses the H01 master frame', () => {
    expect(lightStates.find((l) => l.id === 'golden')!.asset.id).toBe('H01');
  });

  it('puts the morning sun east (right) and the golden sun west (left)', () => {
    const morning = sunPoint(lightStates.find((l) => l.id === 'morning')!.sun!);
    const golden = sunPoint(lightStates.find((l) => l.id === 'golden')!.sun!);
    expect(morning.x).toBeGreaterThan(120);
    expect(golden.x).toBeLessThan(120);
    const blue = sunPoint(lightStates.find((l) => l.id === 'blue')!.sun!);
    expect(blue.y).toBeGreaterThan(112); // below the horizon line
  });
});
