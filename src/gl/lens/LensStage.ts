/**
 * "Lente AETHER": one shared WebGL stage for DOM photographs.
 * A single fixed canvas draws a plane over every `[data-lens]` <img> that is
 * near the viewport, using the img's live bounding box and scissoring to its
 * frame (the img's parent). While a plane is drawn the DOM <img> goes to
 * opacity 0 (never display/visibility, so LCP, alt and fallback stay intact).
 * Effects: scroll-velocity bow + chromatic split, and a liquid ripple that
 * follows the pointer on hover. One context, one ticker; the ticker only
 * runs while at least one plane is on screen. Context loss restores the DOM.
 */
import {
  Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Texture, Vector2, WebGLRenderer, LinearSRGBColorSpace,
} from 'three';
import { gsap } from 'gsap';
import { COVER, NOISE, imageSize, imageTexture, objectPos } from '../common';
import { getVelocity } from '@/lib/scroll';

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uImg;
uniform vec2 uPos;
uniform vec2 uMouse;
uniform float uVel;
uniform float uHover;
uniform float uTime;
${COVER}
${NOISE}
void main() {
  vec2 uv = vUv;
  // Scroll velocity bows the photograph (peak at the centre) and splits the channels.
  float bow = sin(uv.x * 3.14159) * uVel * 0.045;
  uv.y += bow;
  // Hover: a soft liquid ripple around the pointer and a slow push-in.
  vec2 d = uv - uMouse;
  float r = length(d * vec2(uRes.x / uRes.y, 1.0));
  float ripple = (1.0 - smoothstep(0.0, 0.32, r)) * uHover;
  float n = vnoise(uv * 9.0 + uTime * 0.6) - 0.5;
  uv += normalize(d + 1e-4) * ripple * (0.010 + n * 0.014);
  uv = 0.5 + (uv - 0.5) * (1.0 - uHover * 0.05);
  float ca = abs(uVel) * 0.006 + ripple * 0.0016;
  float rC = texture2D(uTex, coverUv(uv + vec2(0.0, ca), uRes, uImg, uPos)).r;
  float gC = texture2D(uTex, coverUv(uv, uRes, uImg, uPos)).g;
  float bC = texture2D(uTex, coverUv(uv - vec2(0.0, ca), uRes, uImg, uPos)).b;
  gl_FragColor = vec4(rC, gC, bC, 1.0);
}
`;

interface Plane {
  img: HTMLImageElement;
  frame: HTMLElement;
  mesh: Mesh;
  material: ShaderMaterial;
  texture: Texture;
  hover: { v: number };
  mouse: Vector2;
  onMove: (e: PointerEvent) => void;
  onEnter: () => void;
  onLeave: () => void;
  skewHost: HTMLElement | null;
}

export class LensStage {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new OrthographicCamera(0, 1, 0, -1, -10, 10);
  private planes = new Map<HTMLImageElement, Plane>();
  private pending = new Set<HTMLImageElement>();
  private io: IntersectionObserver;
  private visible = new Set<HTMLImageElement>();
  private velocity = 0;
  private running = false;
  private lost = false;
  private onLost = (e: Event) => { e.preventDefault(); this.lost = true; this.releaseAll(); };
  private onResize = () => this.resize();
  private tick = (t: number) => this.frame(t);

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.renderer.autoClear = false;
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setScissorTest(true);
    this.resize();
    canvas.addEventListener('webglcontextlost', this.onLost);
    window.addEventListener('resize', this.onResize);
    this.io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        const img = en.target as HTMLImageElement;
        if (en.isIntersecting) { this.visible.add(img); void this.attach(img); } else { this.visible.delete(img); }
      }
      this.sync();
    }, { rootMargin: '25% 0px' });
  }

  observe(img: HTMLImageElement) { this.io.observe(img); }

  private resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.camera.right = window.innerWidth;
    this.camera.bottom = -window.innerHeight;
    this.camera.updateProjectionMatrix();
  }

  private async attach(img: HTMLImageElement) {
    if (this.planes.has(img) || this.pending.has(img) || this.lost) return;
    this.pending.add(img);
    try {
      if (!img.complete) await new Promise<void>((res, rej) => { img.addEventListener('load', () => res(), { once: true }); img.addEventListener('error', () => rej(), { once: true }); });
      await img.decode();
    } catch { this.pending.delete(img); return; }
    this.pending.delete(img);
    if (this.lost || !this.visible.has(img) || this.planes.has(img)) return;

    const [w, h] = imageSize(img);
    const [px, py] = objectPos(img);
    const texture = imageTexture(img);
    const mouse = new Vector2(0.5, 0.5);
    const material = new ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false,
      uniforms: {
        uTex: { value: texture }, uRes: { value: new Vector2(1, 1) }, uImg: { value: new Vector2(w, h) }, uPos: { value: new Vector2(px, py) },
        uMouse: { value: mouse }, uVel: { value: 0 }, uHover: { value: 0 }, uTime: { value: 0 },
      },
    });
    const mesh = new Mesh(new PlaneGeometry(1, 1), material);
    mesh.frustumCulled = false;
    this.scene.add(mesh);

    const frame = img.parentElement ?? img;
    const hover = { v: 0 };
    const onMove = (e: PointerEvent) => {
      const r = img.getBoundingClientRect();
      mouse.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
    };
    const onEnter = () => gsap.to(hover, { v: 1, duration: 0.9, ease: 'aether' });
    const onLeave = () => gsap.to(hover, { v: 0, duration: 0.9, ease: 'aether' });
    frame.addEventListener('pointermove', onMove);
    frame.addEventListener('pointerenter', onEnter);
    frame.addEventListener('pointerleave', onLeave);
    const skewHost = img.closest<HTMLElement>('[data-skew]');
    if (skewHost) { skewHost.dataset.lensOn = '1'; gsap.set(skewHost, { skewY: 0 }); }

    this.planes.set(img, { img, frame, mesh, material, texture, hover, mouse, onMove, onEnter, onLeave, skewHost });
    this.sync();
  }

  private release(p: Plane) {
    p.frame.removeEventListener('pointermove', p.onMove);
    p.frame.removeEventListener('pointerenter', p.onEnter);
    p.frame.removeEventListener('pointerleave', p.onLeave);
    gsap.killTweensOf(p.hover);
    p.img.style.opacity = '';
    p.img.parentElement?.removeAttribute('data-lens-ready');
    if (p.skewHost) delete p.skewHost.dataset.lensOn;
    this.scene.remove(p.mesh);
    p.mesh.geometry.dispose();
    p.material.dispose();
    p.texture.dispose();
  }

  private releaseAll() {
    this.planes.forEach((p) => this.release(p));
    this.planes.clear();
    this.stop();
    this.canvas.style.opacity = '0';
  }

  /** Start/stop the loop depending on whether any plane is on screen. */
  private sync() {
    const any = [...this.planes.keys()].some((img) => this.visible.has(img));
    if (any && !this.running) { this.running = true; gsap.ticker.add(this.tick); }
    if (!any && this.running) this.stop();
  }
  private stop() { if (this.running) { this.running = false; gsap.ticker.remove(this.tick); } }

  private frame(time: number) {
    if (this.lost) return;
    const target = Math.max(-1, Math.min(1, getVelocity() * 0.045));
    this.velocity += (target - this.velocity) * 0.12;
    if (Math.abs(this.velocity) < 0.001) this.velocity = 0;
    const dpr = this.renderer.getPixelRatio();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    this.renderer.clear();
    this.planes.forEach((p) => {
      const on = this.visible.has(p.img);
      p.mesh.visible = on;
      if (!on) return;
      const r = p.img.getBoundingClientRect();
      const f = p.frame.getBoundingClientRect();
      if (r.width < 2 || f.width < 2) { p.mesh.visible = false; return; }
      p.mesh.scale.set(r.width, r.height, 1);
      p.mesh.position.set(r.left + r.width / 2, -(r.top + r.height / 2), 0);
      const u = p.material.uniforms;
      (u.uRes!.value as Vector2).set(r.width, r.height);
      u.uVel!.value = this.velocity;
      u.uHover!.value = p.hover.v;
      u.uTime!.value = time;
      // Scissor to the frame (clamped to the viewport), in device pixels from the bottom edge.
      const x0 = Math.max(0, f.left); const x1 = Math.min(vw, f.right);
      const y0 = Math.max(0, f.top); const y1 = Math.min(vh, f.bottom);
      if (x1 <= x0 || y1 <= y0) { p.mesh.visible = false; return; }
      this.renderer.setScissor(x0, vh - y1, x1 - x0, y1 - y0);
      this.renderer.setViewport(0, 0, vw, vh);
      // Render only this plane.
      this.scene.children.forEach((c) => { c.visible = c === p.mesh; });
      this.renderer.render(this.scene, this.camera);
      if (!p.frame.hasAttribute('data-lens-ready')) { p.frame.setAttribute('data-lens-ready', ''); p.img.style.opacity = '0'; }
    });
    void dpr;
  }

  dispose() {
    this.io.disconnect();
    this.canvas.removeEventListener('webglcontextlost', this.onLost);
    window.removeEventListener('resize', this.onResize);
    this.releaseAll();
    this.renderer.dispose();
  }
}
