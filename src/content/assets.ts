/**
 * Typed asset contract for the web experience.
 *
 * Source of truth for files, dimensions and status is Codex's
 * docs/production/ASSET_MANIFEST.json. Every rendition below is checked
 * against that manifest and against the files on disk by
 * tests/unit/assets.test.ts, so a renamed or resized file fails the suite.
 *
 * Alt text is translated from the manifest's Spanish `altEs` field because
 * the site copy is English.
 */

export type PhotoId =
  | 'H01' | 'H02' | 'A01' | 'A02' | 'A03'
  | 'I01' | 'I02' | 'I03'
  | 'L01' | 'L03' | 'L04'
  | 'M01' | 'M02' | 'M03'
  | 'C01' | 'C02'
  | 'N01' | 'N02'
  | 'T01' | 'T02' | 'T03' | 'T04' | 'T05';

export interface Rendition {
  src: string;
  width: number;
  height: number;
}

export interface PhotoAsset {
  id: PhotoId;
  alt: string;
  /** Intrinsic size of the largest rendition. */
  width: number;
  height: number;
  /** Focal point as fractions [x, y]; used for object-position. */
  focal: [number, number];
  /** WebP renditions, ascending by width. */
  webp: Rendition[];
  /** Optional JPEG for browsers without WebP. */
  jpeg?: Rendition;
}

const r = (src: string, width: number, height: number): Rendition => ({ src, width, height });
const base = '/assets/aether';

export const photos: Record<PhotoId, PhotoAsset> = {
  H01: {
    id: 'H01',
    alt: 'A limestone and glass residence on a rocky shore, with the lake and mountains behind it in low golden light.',
    width: 1672, height: 941, focal: [0.57, 0.5],
    webp: [r(`${base}/hero/arrival-960.webp`, 960, 540), r(`${base}/hero/arrival-1280.webp`, 1280, 720), r(`${base}/hero/arrival.webp`, 1672, 941)],
    jpeg: r(`${base}/hero/arrival-1280.jpg`, 1280, 720),
  },
  H02: {
    id: 'H02',
    alt: 'The glass pavilion runs along the slope above a pool facing the lake.',
    width: 941, height: 1672, focal: [0.54, 0.5],
    webp: [r(`${base}/mobile/arrival-540.webp`, 540, 959), r(`${base}/mobile/arrival-780.webp`, 780, 1386), r(`${base}/mobile/arrival.webp`, 941, 1672)],
    jpeg: r(`${base}/mobile/arrival-780.jpg`, 780, 1386),
  },
  A01: {
    id: 'A01',
    alt: 'Single-storey façade: a walnut suite, a glass pavilion, a limestone wall and the pool in front.',
    width: 1672, height: 941, focal: [0.51, 0.53],
    webp: [r(`${base}/architecture/south-facade-960.webp`, 960, 540), r(`${base}/architecture/south-facade.webp`, 1672, 941)],
  },
  A02: {
    id: 'A02',
    alt: 'A stone terrace between bronze-framed glazing and a pool running parallel to the lake.',
    width: 1672, height: 941, focal: [0.58, 0.59],
    webp: [r(`${base}/architecture/terrace-threshold-960.webp`, 960, 540), r(`${base}/architecture/terrace-threshold.webp`, 1672, 941)],
  },
  A03: {
    id: 'A03',
    alt: 'Elevated view of the house, the pool and the folds of the lake shore.',
    width: 1672, height: 941, focal: [0.6, 0.55],
    webp: [r(`${base}/architecture/shoreline-overview-960.webp`, 960, 540), r(`${base}/architecture/shoreline-overview.webp`, 1672, 941)],
  },
  N01: {
    id: 'N01',
    alt: 'Arriving from the north: a limestone wall with the entrance door, the walnut volume and a stone path climbing down through rock at sunset, the lake and mountains beyond.',
    width: 1680, height: 944, focal: [0.55, 0.55],
    webp: [r(`${base}/architecture/north-arrival-960.webp`, 960, 539), r(`${base}/architecture/north-arrival.webp`, 1680, 944)],
  },
  N02: {
    id: 'N02',
    alt: 'Aerial view at blue hour: the limestone slab, the lit glass pavilion between the walnut suite and the limestone wall, the terrace and the pool above the lakeside rock.',
    width: 1680, height: 944, focal: [0.55, 0.45],
    webp: [r(`${base}/architecture/aerial-blue-hour-960.webp`, 960, 539), r(`${base}/architecture/aerial-blue-hour.webp`, 1680, 944)],
  },
  I01: {
    id: 'I01',
    alt: 'A linen sofa and a low dark-stone table facing the lake, framed by tall windows.',
    width: 1672, height: 941, focal: [0.57, 0.59],
    webp: [r(`${base}/interiors/living-960.webp`, 960, 540), r(`${base}/interiors/living.webp`, 1672, 941)],
  },
  I02: {
    id: 'I02',
    alt: 'A walnut and stone island with a dining table beside the glass wall.',
    width: 1448, height: 1086, focal: [0.58, 0.62],
    webp: [r(`${base}/interiors/kitchen-960.webp`, 960, 720), r(`${base}/interiors/kitchen.webp`, 1448, 1086)],
  },
  I03: {
    id: 'I03',
    alt: 'A low linen bed beside a single deep window looking out to the lake.',
    width: 1448, height: 1086, focal: [0.54, 0.63],
    webp: [r(`${base}/interiors/west-suite-960.webp`, 960, 720), r(`${base}/interiors/west-suite.webp`, 1448, 1086)],
  },
  L01: {
    id: 'L01',
    alt: 'First cold light over the lake, with low eastern sun raking across the house.',
    width: 1672, height: 941, focal: [0.66, 0.53],
    webp: [r(`${base}/lighting/morning-960.webp`, 960, 540), r(`${base}/lighting/morning.webp`, 1672, 941)],
  },
  L03: {
    id: 'L03',
    alt: 'Warm interior light reflected in the pool under a blue-hour sky.',
    width: 1672, height: 941, focal: [0.66, 0.53],
    webp: [r(`${base}/lighting/blue-hour-960.webp`, 960, 540), r(`${base}/lighting/blue-hour.webp`, 1672, 941)],
  },
  L04: {
    id: 'L04',
    alt: 'Lit interiors outline the pavilion in front of the dark lake at night.',
    width: 1672, height: 941, focal: [0.66, 0.53],
    webp: [r(`${base}/lighting/night-960.webp`, 960, 540), r(`${base}/lighting/night.webp`, 1672, 941)],
  },
  M01: {
    id: 'M01',
    alt: 'The joint between a dark bronze mullion and a porous limestone threshold.',
    width: 1254, height: 1254, focal: [0.49, 0.55],
    webp: [r(`${base}/materials/limestone-bronze-720.webp`, 720, 720), r(`${base}/materials/limestone-bronze.webp`, 1254, 1254)],
  },
  M02: {
    id: 'M02',
    alt: 'Vertical grain and shadow between smoked walnut slats.',
    width: 1254, height: 1254, focal: [0.59, 0.49],
    webp: [r(`${base}/materials/smoked-walnut-720.webp`, 720, 720), r(`${base}/materials/smoked-walnut.webp`, 1254, 1254)],
  },
  M03: {
    id: 'M03',
    alt: 'Dark ripples crossing a thin limestone edge with amber reflections.',
    width: 1254, height: 1254, focal: [0.62, 0.62],
    webp: [r(`${base}/materials/infinity-edge-720.webp`, 720, 720), r(`${base}/materials/infinity-edge.webp`, 1254, 1254)],
  },
  C01: {
    id: 'C01',
    alt: 'The lit interior reflected in the water at the right of a lake at dusk.',
    width: 2172, height: 724, focal: [0.7, 0.58],
    webp: [r(`${base}/closing/private-viewing-960.webp`, 960, 320), r(`${base}/closing/private-viewing-1440.webp`, 1440, 480), r(`${base}/closing/private-viewing.webp`, 2172, 724)],
  },
  C02: {
    id: 'C02',
    alt: 'Terrace and pavilion at blue hour, warm interior light glowing on the pool.',
    width: 941, height: 1672, focal: [0.57, 0.58],
    webp: [r(`${base}/mobile/private-viewing-540.webp`, 540, 959), r(`${base}/mobile/private-viewing-780.webp`, 780, 1386), r(`${base}/mobile/private-viewing.webp`, 941, 1672)],
  },
  T01: { id: 'T01', alt: '', width: 360, height: 240, focal: [0.5, 0.5], webp: [r(`${base}/diagrams/thumbs/living.webp`, 360, 240)] },
  T02: { id: 'T02', alt: '', width: 360, height: 240, focal: [0.5, 0.5], webp: [r(`${base}/diagrams/thumbs/kitchen.webp`, 360, 240)] },
  T03: { id: 'T03', alt: '', width: 360, height: 240, focal: [0.5, 0.5], webp: [r(`${base}/diagrams/thumbs/suite.webp`, 360, 240)] },
  T04: { id: 'T04', alt: '', width: 360, height: 240, focal: [0.5, 0.5], webp: [r(`${base}/diagrams/thumbs/terrace.webp`, 360, 240)] },
  T05: { id: 'T05', alt: '', width: 360, height: 240, focal: [0.5, 0.5], webp: [r(`${base}/diagrams/thumbs/pool.webp`, 360, 240)] },
};

/** Assets the manifest marks BLOCKED. Kept here so the UI never pretends they exist. */
export const blockedAssets = ['V01', 'V02', 'V03', 'V04', 'V05'] as const;

export const srcSet = (asset: PhotoAsset): string =>
  asset.webp.map((x) => `${x.src} ${x.width}w`).join(', ');

/** AVIF twins (scripts/make-avif.py) sit next to every WebP with the same stem. */
export const avifSrcSet = (asset: PhotoAsset): string =>
  asset.webp.map((x) => `${x.src.replace(/\.webp$/, '.avif')} ${x.width}w`).join(', ');

export const largest = (asset: PhotoAsset): Rendition => asset.webp[asset.webp.length - 1]!;

export const objectPosition = (asset: PhotoAsset): string =>
  `${Math.round(asset.focal[0] * 100)}% ${Math.round(asset.focal[1] * 100)}%`;
