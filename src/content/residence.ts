/**
 * Residence data. Geometry follows docs/production/ARCHITECTURE_BIBLE.md
 * (local metres, x grows east, y grows toward the lake, origin at the NW
 * corner of the envelope) and the D01/D03 plan contract (viewBox 900×640,
 * origin [90, 124], 24 px per metre). All dimensions are fictional.
 */
import hotspotData from '../../public/assets/aether/diagrams/hotspots.json';
import type { PhotoId } from './assets';

export const PLAN = {
  viewBox: { width: 900, height: 640 },
  origin: { x: hotspotData.origin[0]!, y: hotspotData.origin[1]! },
  pxPerMeter: hotspotData.pixelsPerMeter,
} as const;

export interface RectM { x: number; y: number; w: number; h: number }

/** Convert a metre-space rectangle into plan viewBox units. */
export const toPlan = (rect: RectM) => ({
  x: PLAN.origin.x + rect.x * PLAN.pxPerMeter,
  y: PLAN.origin.y + rect.y * PLAN.pxPerMeter,
  width: rect.w * PLAN.pxPerMeter,
  height: rect.h * PLAN.pxPerMeter,
});

/** Percent position of an intrinsic plan point inside the drawn plan box. */
export const planPercent = (point: readonly [number, number] | number[]) => ({
  left: (point[0]! / PLAN.viewBox.width) * 100,
  top: (point[1]! / PLAN.viewBox.height) * 100,
});

export type ZoneId = 'suite' | 'living' | 'kitchen' | 'terrace' | 'pool';

export interface Zone {
  id: ZoneId;
  label: string;
  rect: RectM;
  area: number;
  dimensions: string;
  /** Hotspot point in plan viewBox units, from hotspots.json (D03). */
  point: [number, number];
  photo: PhotoId;
  thumb: PhotoId;
  summary: string;
  detail: string;
}

const zoneCopy: Record<ZoneId, { rect: RectM; detail: string; photo: PhotoId; thumb: PhotoId }> = {
  suite: {
    rect: { x: 0, y: 0, w: 8, h: 10 }, photo: 'I03', thumb: 'T03',
    detail: 'The private west wing, clad in smoked-walnut slats. One deep window frames the lake; linen curtains soften the evening sun.',
  },
  living: {
    rect: { x: 8, y: 3, w: 7, h: 7 }, photo: 'I01', thumb: 'T01',
    detail: 'The west half of the pavilion. A linear linen sofa and a monolithic graphite table face the water through floor-to-ceiling glass.',
  },
  kitchen: {
    rect: { x: 15, y: 3, w: 7, h: 7 }, photo: 'I02', thumb: 'T02',
    detail: 'A walnut-and-stone island set parallel to the façade, with the dining table at the glass and the lake beyond.',
  },
  terrace: {
    rect: { x: 0, y: 10, w: 30, h: 5 }, photo: 'A02', thumb: 'T04',
    detail: 'A 30-metre limestone deck at the same level as the floor inside. The slab overhangs it by 1.8 metres.',
  },
  pool: {
    rect: { x: 9, y: 15, w: 18, h: 3.5 }, photo: 'H01', thumb: 'T05',
    detail: 'A single 18-metre basin offset slightly east, its infinity edge turned south toward the lake.',
  },
};

export const zones: Zone[] = hotspotData.hotspots.map((h) => {
  const id = h.id as ZoneId;
  const c = zoneCopy[id];
  return {
    id,
    label: h.label,
    rect: c.rect,
    area: Math.round(c.rect.w * c.rect.h),
    dimensions: `${c.rect.w} × ${c.rect.h} m`,
    point: [h.point[0]!, h.point[1]!],
    photo: c.photo,
    thumb: c.thumb,
    summary: h.description,
    detail: c.detail,
  };
});

/** Additional plan areas without a hotspot (drawn, not selectable). */
export const planOnlyAreas: { id: string; label: string; rect: RectM }[] = [
  { id: 'gallery', label: 'Gallery', rect: { x: 8, y: 0, w: 14, h: 3 } },
  { id: 'entry', label: 'Entry & service', rect: { x: 22, y: 0, w: 8, h: 10 } },
];

export const facts = [
  { term: 'Envelope', value: '30 × 10 m', note: '300 m², one storey' },
  { term: 'Slab', value: '0.40 m edge', note: '1.8 m overhang to the south' },
  { term: 'Terrace', value: '30 × 5 m', note: 'Level with the floor inside' },
  { term: 'Pool', value: '18 × 3.5 m', note: 'Infinity edge facing the lake' },
  { term: 'Orientation', value: 'South', note: 'Arrival from the north slope' },
] as const;

/** South elevation bands, west to east (metres along the façade). */
export const elevationBands = [
  { id: 'west', name: 'The suite', material: 'Smoked walnut, vertical slats', span: 8, from: 0 },
  { id: 'centre', name: 'The pavilion', material: 'Glass in blackened-bronze mullions', span: 14, from: 8 },
  { id: 'east', name: 'The wall', material: 'Stratified limestone, entry spine', span: 8, from: 22 },
] as const;
