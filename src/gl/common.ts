/**
 * Shared Three.js helpers for the photographic shaders. Both effects draw a
 * single full-screen quad with an orthographic camera; textures are the very
 * <img> elements already decoded by the page (no second download). Colours
 * pass through untouched (no colour-space conversion) so the canvas matches
 * the DOM image exactly at rest.
 */
import {
  CanvasTexture, LinearFilter, LinearSRGBColorSpace, Mesh, NoColorSpace, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial,
  Texture, WebGLRenderer, type IUniform,
} from 'three';

export const webglAvailable = (): boolean => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

/**
 * Diagnostic switch: ?nogl=hero,light,lens (or ?nogl=all) turns individual WebGL
 * effects off so a visual problem can be traced to one canvas on a given GPU.
 */
export const glAllowed = (name: 'hero' | 'light' | 'lens'): boolean => {
  const params = new URLSearchParams(window.location.search);
  // Firefox draws these canvases inside clip-path / overflow-clipped parents with black, partly painted
  // rectangles (reported on a real machine). The DOM photographs are the designed fallback, so Firefox
  // keeps them; ?gl=force re-enables the effects for testing there.
  if (/firefox/i.test(navigator.userAgent) && params.get('gl') !== 'force') return false;
  const v = params.get('nogl');
  if (!v) return true;
  return !(v === 'all' || v.split(',').includes(name));
};

export const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

/** Same maths as CSS object-fit: cover + object-position. */
export const COVER = /* glsl */ `
vec2 coverUv(vec2 uv, vec2 res, vec2 img, vec2 pos) {
  float rs = res.x / res.y;
  float ri = img.x / img.y;
  vec2 scale = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
  vec2 offset = (1.0 - scale) * vec2(pos.x, 1.0 - pos.y);
  return uv * scale + offset;
}
`;

export const NOISE = /* glsl */ `
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
`;

/**
 * Upload at the image's natural size. <img> width/height attributes describe
 * layout, not the rendition srcset picked, so the bitmap is copied first.
 */
export function imageTexture(img: HTMLImageElement): Texture {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  c.getContext('2d')!.drawImage(img, 0, 0);
  const t = new CanvasTexture(c);
  t.colorSpace = NoColorSpace;
  t.minFilter = LinearFilter;
  t.magFilter = LinearFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

export const imageSize = (img: HTMLImageElement): [number, number] => [img.naturalWidth || img.width, img.naturalHeight || img.height];

/** Parse a computed object-position like "57% 50%" into fractions. */
export function objectPos(img: HTMLImageElement): [number, number] {
  const [x = '50%', y = '50%'] = getComputedStyle(img).objectPosition.split(' ');
  return [parseFloat(x) / 100, parseFloat(y) / 100];
}

export interface Quad {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: OrthographicCamera;
  material: ShaderMaterial;
  resize: (force?: boolean, draw?: boolean) => void;
  render: () => void;
  /** True when all four corners of the last draw are opaque (the whole canvas was painted). */
  coverageOk: () => boolean;
  dispose: () => void;
}

export function createQuad(canvas: HTMLCanvasElement, fragment: string, uniforms: Record<string, IUniform>, maxDpr = 1.75): Quad {
  // Transparent canvas: any area the GPU fails to draw shows the real <img> underneath (same photograph)
  // instead of an opaque black rectangle. The fragment shaders always write alpha 1.0 where they draw.
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const material = new ShaderMaterial({ vertexShader: VERT, fragmentShader: fragment, uniforms, depthTest: false, depthWrite: false });
  const geometry = new PlaneGeometry(2, 2);
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  scene.add(mesh);

  // The drawing buffer must always track the element's *current* CSS box and the *current* devicePixelRatio.
  // Measuring once (or only on window "resize") leaves a stale buffer after layout changes, zoom, DPR changes
  // or breakpoint switches, which shows up as a plate drawn into only part of the canvas.
  let lastW = 0;
  let lastH = 0;
  let lastDpr = 0;
  const resize = (force = false, draw = true) => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    if (!force && w === lastW && h === lastH && dpr === lastDpr) return;
    lastW = w; lastH = h; lastDpr = dpr;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    const res = uniforms.uRes?.value as { set?: (x: number, y: number) => void } | undefined;
    res?.set?.(w, h);
    // Changing the buffer size clears it: redraw immediately so the canvas is never left blank/partial.
    if (draw && !disposed) renderer.render(scene, camera);
  };
  let disposed = false;
  resize(true, false);
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resize()) : null;
  observer?.observe(canvas);
  const onDprChange = () => resize();
  window.addEventListener('resize', onDprChange);

  return {
    renderer, scene, camera, material, resize,
    render: () => renderer.render(scene, camera),
    coverageOk: () => {
      // Read the four corners of the buffer right after a draw: every one must be opaque.
      const gl = renderer.getContext();
      const W = gl.drawingBufferWidth;
      const H = gl.drawingBufferHeight;
      const px = new Uint8Array(4);
      for (const [x, y] of [[0, 0], [W - 1, 0], [0, H - 1], [W - 1, H - 1]] as const) {
        gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        if (px[3]! < 250) return false;
      }
      return true;
    },
    dispose: () => {
      disposed = true;
      observer?.disconnect();
      window.removeEventListener('resize', onDprChange);
      geometry.dispose();
      material.dispose();
      Object.values(uniforms).forEach((u) => { if (u.value instanceof Texture) u.value.dispose(); });
      renderer.dispose();
    },
  };
}
