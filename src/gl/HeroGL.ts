/**
 * "Living photograph" for the hero (desktop, fine pointer, motion allowed).
 * There is no depth map, so depth is approximated by frame height: the rocky
 * foreground (bottom) moves more than the mountains (top), giving a restrained
 * 2.5D camera drift with the pointer. Scroll pushes the camera toward the
 * pavilion. Film grain and a soft vignette finish the plate. Amplitudes are
 * deliberately small so the architecture never visibly warps.
 */
import { Vector2 } from 'three';
import { COVER, NOISE, createQuad, imageSize, imageTexture, objectPos, type Quad } from './common';

const FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uImg;
uniform vec2 uPos;
uniform vec2 uMouse;
uniform float uScroll;
uniform float uZoom;
uniform float uTime;
${COVER}
${NOISE}
float grain(vec2 p, float t) { return fract(sin(dot(p + t, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 uv = vUv;
  float depth = smoothstep(0.25, 1.0, 1.0 - uv.y);
  vec2 focus = vec2(0.62, 0.52);
  float zoom = 1.0 - uZoom - uScroll * 0.19;
  uv = focus + (uv - focus) * zoom;
  uv += uMouse * (0.0035 + depth * 0.011);
  // Living water: only the lower frame (lake and pool), and only pixels that read
  // as water (blue-green, not warm stone or timber). The slab is never displaced.
  vec3 base = texture2D(uTex, coverUv(uv, uRes, uImg, uPos)).rgb;
  float region = 1.0 - smoothstep(0.30, 0.42, vUv.y);
  float waterness = smoothstep(0.0, 0.05, base.b - base.r * 0.98) * smoothstep(0.0, 0.04, base.g - base.r * 0.9);
  float wMask = region * waterness;
  float ripple = (sin(vUv.x * 90.0 + uTime * 0.9 + vnoise(vUv * 14.0 + uTime * 0.25) * 6.0) * 0.5 + 0.5) - 0.5;
  vec2 wuv = uv + vec2(ripple * 0.0016, ripple * 0.0007) * wMask;
  vec3 col = texture2D(uTex, coverUv(wuv, uRes, uImg, uPos)).rgb;
  float spec = (1.0 - smoothstep(0.0, 0.55, abs(vUv.x - (uMouse.x * 0.5 + 0.5)))) * wMask * (0.5 + ripple);
  col += vec3(1.0, 0.9, 0.72) * spec * 0.05;
  float vig = 1.0 - smoothstep(0.38, 1.15, length((vUv - 0.5) * vec2(1.0, 0.85)));
  col *= mix(0.86, 1.0, vig);
  col += (grain(gl_FragCoord.xy, floor(uTime * 24.0)) - 0.5) * 0.035;
  // Never let a stray NaN/Inf turn pixels black.
  col = clamp(col, 0.0, 1.0);
  gl_FragColor = vec4(col, 1.0);
}
`;

export class HeroGL {
  private quad: Quad;
  private uniforms: Record<string, { value: unknown }>;
  private mouse = new Vector2();
  private target = new Vector2();
  lost = false;

  constructor(private canvas: HTMLCanvasElement, img: HTMLImageElement) {
    const [w, h] = imageSize(img);
    const [px, py] = objectPos(img);
    this.uniforms = {
      uTex: { value: imageTexture(img) },
      uRes: { value: new Vector2(1, 1) },
      uImg: { value: new Vector2(w, h) },
      uPos: { value: new Vector2(px, py) },
      uMouse: { value: this.mouse },
      uScroll: { value: 0 },
      uZoom: { value: 0 },
      uTime: { value: 0 },
    };
    this.quad = createQuad(canvas, FRAG, this.uniforms, 1.5);
    canvas.addEventListener('webglcontextlost', this.onLost, false);
  }

  private onLost = (e: Event) => { e.preventDefault(); this.lost = true; };

  setPointer(x: number, y: number) { this.target.set(x, y); }
  setScroll(p: number) { this.uniforms.uScroll!.value = p; }
  setZoom(z: number) { this.uniforms.uZoom!.value = z; }
  resize() { this.quad.resize(); }

  /** Advance one frame; returns false when the context is gone. */
  frame(time: number): boolean {
    if (this.lost) return false;
    this.mouse.lerp(this.target, 0.06);
    this.uniforms.uTime!.value = time;
    this.quad.render();
    // Self-check on a few early frames: if this GPU left part of the canvas unpainted, give up and
    // let the real photograph show (Arrival hides the canvas when frame() returns false).
    this.frames += 1;
    if ((this.frames === 2 || this.frames === 20 || this.frames === 120) && !this.quad.coverageOk()) {
      this.lost = true;
      return false;
    }
    return true;
  }
  private frames = 0;

  dispose() {
    this.canvas.removeEventListener('webglcontextlost', this.onLost);
    this.quad.dispose();
  }
}
