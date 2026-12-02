/**
 * Light & Time states. File paths and order come from Codex's S01 contract
 * (public/assets/aether/sequences/light-study.json, mode "manual-cut").
 * Sun description follows the architecture bible ("Sol y exposición").
 *
 * The four images are separate light studies of one frame, not a rendered
 * time-lapse: they are switched by cut / wipe and never cross-dissolved or
 * tinted to fake intermediate hours.
 */
import study from '../../public/assets/aether/sequences/light-study.json';
import { photos, type PhotoAsset } from './assets';

export type LightId = 'morning' | 'golden' | 'blue' | 'night';

export interface LightState {
  id: LightId;
  label: string;
  hour: string;
  asset: PhotoAsset;
  description: string;
  /**
   * Position along the sky arc seen from the lake (looking north):
   * 0 = east horizon (right), 1 = west horizon (left). > 1 = below horizon.
   * null = sun not shown.
   */
  sun: number | null;
  /** Wipe direction: where the new light enters from. */
  from: 'left' | 'right' | 'top' | 'bottom';
}

const assetFor: Record<string, PhotoAsset> = {
  L01: photos.L01,
  L02: photos.H01,
  L03: photos.L03,
  L04: photos.L04,
};

const meta: Record<LightId, Omit<LightState, 'id' | 'label' | 'asset'>> = {
  morning: {
    hour: 'Early morning',
    description: 'Low sun from the east rakes the limestone from the right; shadows fall west. The lake still holds the cold of first light.',
    sun: 0.14,
    from: 'right',
  },
  golden: {
    hour: 'Late afternoon',
    description: 'Sun from the west. Warm reflections run across the exposed rock and the stone; shadows stretch east.',
    sun: 0.86,
    from: 'left',
  },
  blue: {
    hour: 'After sunset',
    description: 'Direct sun is gone. The sky becomes the light source and warm interior light appears under the eave.',
    sun: 1.06,
    from: 'top',
  },
  night: {
    hour: 'After dark',
    description: 'Interiors at 2700 K draw the pavilion. The lake keeps almost no light.',
    sun: null,
    from: 'bottom',
  },
};

export const lightStates: LightState[] = study.frames.map((f) => {
  const id = f.id as LightId;
  return { id, label: f.label, asset: assetFor[f.asset]!, ...meta[id] };
});

export const defaultLight = study.default as LightId;
export const lightMode = study.mode; // "manual-cut"

/** Point on the sun arc (viewBox 0 0 240 132, centre 120,112, radius 96). */
export const sunPoint = (t: number) => {
  const theta = t * Math.PI;
  return { x: 120 + 96 * Math.cos(theta), y: 112 - 96 * Math.sin(theta) };
};
