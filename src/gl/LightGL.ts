/**
 * Light-front transition for The Art of Light. Reveals the next real light
 * study behind a soft, noise-shaped front that travels in the direction the
 * light comes from, with a slight refraction and a warm glint on the front.
 * It is a wipe between two photographs — at every pixel the output is either
 * one study, the other, or their edge — never a synthetic intermediate hour.
 * At progress 0 and 1 the output equals the DOM image exactly, so the canvas
 * can appear and disappear without a visible cut. Renders only while a
 * transition runs.
 */
import { Vector2 } from 'three';
import { gsap } from 'gsap';
import { COVER, NOISE, createQuad, imageSize, imageTexture, type Quad } from './common';

const FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform vec2 uRes;
uniform vec2 uFromImg;
uniform vec2 uToImg;
uniform vec2 uPos;
uniform vec2 uDir;
uniform float uOffset;
uniform float uProgress;
uniform float uTime;
${COVER}
${NOISE}
void main() {
  vec2 uv = vUv;
  float s = dot(uv, uDir) + uOffset;
  s += (vnoise(uv * vec2(3.0, 5.0) + uTime * 0.35) - 0.5) * 0.12;
  float f = mix(-0.25, 1.25, uProgress);
  float reveal = 1.0 - smoothstep(f - 0.18, f, s);
  float life = sin(uProgress * 3.14159265);
  float band = exp(-pow((s - f + 0.09) * 9.0, 2.0)) * life;
  vec2 toUv = uv + uDir * band * 0.022;
  vec2 fromUv = uv - uDir * band * 0.012;
  vec3 a = texture2D(uFrom, coverUv(fromUv, uRes, uFromImg, uPos)).rgb;
  vec3 b = texture2D(uTo, coverUv(toUv, uRes, uToImg, uPos)).rgb;
  vec3 col = mix(a, b, reveal);
  col += vec3(0.82, 0.71, 0.54) * band * 0.28;
  gl_FragColor = vec4(col, 1.0);
}
`;

const DIRS: Record<'left' | 'right' | 'top' | 'bottom', [number, number, number]> = {
  right: [-1, 0, 1],
  left: [1, 0, 0],
  top: [0, -1, 1],
  bottom: [0, 1, 0],
};

export class LightGL {
  private quad: Quad;
  private u: Record<string, { value: unknown }>;
  private textures = new Map<HTMLImageElement, ReturnType<typeof imageTexture>>();
  lost = false;

  constructor(private canvas: HTMLCanvasElement, position: [number, number]) {
    this.u = {
      uFrom: { value: null },
      uTo: { value: null },
      uRes: { value: new Vector2(1, 1) },
      uFromImg: { value: new Vector2(1, 1) },
      uToImg: { value: new Vector2(1, 1) },
      uPos: { value: new Vector2(position[0], position[1]) },
      uDir: { value: new Vector2(-1, 0) },
      uOffset: { value: 1 },
      uProgress: { value: 0 },
      uTime: { value: 0 },
    };
    this.quad = createQuad(canvas, FRAG, this.u, 1.5);
    canvas.addEventListener('webglcontextlost', this.onLost, false);
  }

  private onLost = (e: Event) => { e.preventDefault(); this.lost = true; };

  private tex(img: HTMLImageElement) {
    let t = this.textures.get(img);
    if (!t) { t = imageTexture(img); this.textures.set(img, t); }
    return t;
  }

  transition(from: HTMLImageElement, to: HTMLImageElement, dir: keyof typeof DIRS, duration = 1.5): Promise<void> {
    if (this.lost) return Promise.reject(new Error('webgl context lost'));
    this.quad.resize();
    const [dx, dy, off] = DIRS[dir];
    (this.u.uDir!.value as Vector2).set(dx, dy);
    this.u.uOffset!.value = off;
    this.u.uFrom!.value = this.tex(from);
    this.u.uTo!.value = this.tex(to);
    (this.u.uFromImg!.value as Vector2).set(...imageSize(from));
    (this.u.uToImg!.value as Vector2).set(...imageSize(to));
    const state = { p: 0 };
    const start = performance.now();
    return new Promise((resolve) => {
      gsap.to(state, {
        p: 1,
        duration,
        ease: 'power2.inOut',
        onUpdate: () => {
          this.u.uProgress!.value = state.p;
          this.u.uTime!.value = (performance.now() - start) / 1000;
          if (!this.lost) this.quad.render();
        },
        onComplete: () => resolve(),
      });
      this.u.uProgress!.value = 0;
      this.quad.render();
    });
  }

  dispose() {
    this.canvas.removeEventListener('webglcontextlost', this.onLost);
    this.textures.forEach((t) => t.dispose());
    this.quad.dispose();
  }
}
