// The window: a fogged pane with condensation in front of a garden photo.
// One full-screen OGL shader behind every page. The pointer wipes the fog (a decaying mask in a
// ping-pong render target), beads grow and evaporate, a few drops run and leave clear trails.
// Off under reduced motion, Save-Data or without WebGL: the CSS fallback (blurred photo + bead SVG)
// stays visible instead. Runs on gsap.ticker (one clock).
import { Renderer, Program, Mesh, Triangle, Texture, RenderTarget } from 'ogl';
import { gsap } from 'gsap';

const SCENE = matchMedia('(max-width: 700px)').matches ? '/assets/beauty/window/958-720.jpg' : '/assets/beauty/window/958.jpg';
const IMG = [1920, 1200];

const vertex = /* glsl */ `
attribute vec2 position; attribute vec2 uv; varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }`;

const brushFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tPrev;
uniform vec2 uA, uB;
uniform float uR, uDecay, uAspect, uOn;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float seg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float t = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0); return length(pa - ba * t); }
void main(){
  float prev = max(texture2D(tPrev, vUv).r - uDecay, 0.0);
  vec2 asp = vec2(uAspect, 1.0);
  float d = seg(vUv * asp, uA * asp, uB * asp);
  float ragged = uR * (0.8 + 0.35 * vn(vUv * vec2(uAspect, 1.0) * 28.0));
  float b = smoothstep(ragged, ragged * 0.45, d) * uOn;
  gl_FragColor = vec4(max(prev, b), 0.0, 0.0, 1.0);
}`;

const windowFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene, tMask;
uniform vec2 uRes, uImg;
uniform float uTime, uFog, uRain, uBeads;

vec3 h32(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 cover(vec2 uv){ float ra = uRes.x / uRes.y, ia = uImg.x / uImg.y; vec2 s = ra > ia ? vec2(1.0, ia / ra) : vec2(ra / ia, 1.0); return (uv - 0.5) * s + 0.5; }

// condensation beads in one grid: xy = lens normal * coverage, z = coverage
vec3 beads(vec2 p, float scale, float t, float seed){
  vec2 g = p * scale; vec2 id = floor(g); vec2 f = fract(g) - 0.5;
  vec3 n = h32(id + seed);
  vec3 m = h32(id * 1.7 + seed + 11.0);
  vec2 c = (n.xy - 0.5) * 0.55;
  float life = fract(t * 0.025 * (0.4 + m.x) + m.y);
  float r = mix(0.1, 0.36, n.z * n.z) * smoothstep(0.0, 0.2, life) * smoothstep(1.0, 0.85, life) * step(0.45, m.z);
  vec2 d = f - c; float l = length(d * vec2(1.0, 0.92));
  float cov = r > 0.001 ? smoothstep(r, r * 0.72, l) : 0.0;
  return vec3(d / max(r, 1e-3) * cov, cov);
}

// running drops: xy = lens normal, z = head coverage, w = clear trail
vec4 runs(vec2 p, float t, float cols, float seed){
  float x = p.x * cols; float id = floor(x); float fx = fract(x) - 0.5;
  vec3 n = h32(vec2(id, seed));
  float cycle = t * mix(0.035, 0.09, n.x) + n.y * 9.0;
  float ci = floor(cycle); float ph = fract(cycle);
  vec3 m = h32(vec2(id + seed, ci));
  float on = step(0.55, m.z);
  float headY = 1.12 - ph * ph * 1.5;
  float wob = (m.x - 0.5) * 0.5 + sin(p.y * 22.0 + m.y * 6.28) * 0.06;
  float dx = (fx - wob) / cols;
  float dy = p.y - headY;
  float r = mix(0.009, 0.017, m.y);
  vec2 dd = vec2(dx, dy * 0.75);
  float head = smoothstep(r, r * 0.7, length(dd)) * on;
  float tw = max(r * 0.5 * (1.0 - smoothstep(0.0, 0.55, dy)), 1e-4);
  float trail = smoothstep(tw, tw * 0.3, abs(dx)) * step(0.0, dy) * on * smoothstep(1.0, 0.75, ph);
  // beads left inside the trail
  float bead = smoothstep(0.55, 0.9, sin(dy * 140.0 + m.x * 6.0)) * trail;
  return vec4(dd / r * head, head + bead * 0.6, trail);
}

void main(){
  vec2 uv = vUv;
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * asp, uv.y);
  float t = uTime;

  float mask = texture2D(tMask, uv).r;
  float wipe = smoothstep(0.04, 0.55, mask);

  vec3 b1 = beads(p, 22.0, t, 1.0);
  vec3 b2 = beads(p, 52.0, t * 1.3, 7.0);
  vec4 r1 = runs(p, t, 7.0, 3.0) * uRain;

  float keep = (1.0 - wipe) * uBeads;
  float beadCov = max(b1.z, b2.z * 0.85) * keep;
  vec2 nrm = (b1.xy + b2.xy * 0.8) * keep + r1.xy;
  float drop = max(beadCov, r1.z);
  float clear = max(max(drop, r1.w * 0.9), wipe);

  vec2 suv = cover(uv);
  vec3 sharp = texture2D(tScene, suv - nrm * 0.03).rgb;
  vec3 blur = texture2D(tScene, suv, 4.5).rgb * 0.4
            + texture2D(tScene, suv + vec2(0.012, 0.008), 5.0).rgb * 0.3
            + texture2D(tScene, suv - vec2(0.010, 0.012), 5.0).rgb * 0.3;

  float breath = 0.06 * sin(p.x * 2.3 + t * 0.11) * sin(p.y * 1.7 - t * 0.08);
  float fogAmt = clamp(uFog + breath, 0.0, 1.0);
  vec3 fogCol = vec3(0.886, 0.925, 0.898);
  vec3 fogged = mix(blur, fogCol, fogAmt);
  float grain = h21(uv * uRes + fract(t * 7.0) * 91.0) - 0.5;
  fogged += grain * 0.03;

  vec3 lit = mix(sharp, fogCol, 0.3 * drop * (1.0 - wipe)) + 0.04 * drop;
  vec3 col = mix(fogged, lit, clear);
  float ln = length(nrm);
  col *= 1.0 - drop * smoothstep(0.55, 1.0, ln) * 0.3;
  vec3 N = normalize(vec3(-nrm, 0.7));
  col += pow(max(dot(N, normalize(vec3(-0.45, 0.55, 0.7))), 0.0), 28.0) * drop * 0.9;
  float edge = smoothstep(0.02, 0.2, mask) * smoothstep(0.55, 0.22, mask);
  col += edge * 0.07;
  gl_FragColor = vec4(col, 1.0);
}`;

const prefersReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function softwareGL() {
  try {
    const g = document.createElement('canvas').getContext('webgl');
    const ext = g.getExtension('WEBGL_debug_renderer_info');
    const r = ext ? g.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
    g.getExtension('WEBGL_lose_context')?.loseContext();
    return /swiftshader|llvmpipe|software/i.test(r);
  } catch { return false; }
}

export function dewSupported() {
  if (prefersReduced()) return false;
  if (navigator.connection?.saveData) return false;
  try { return !!document.createElement('canvas').getContext('webgl'); } catch { return false; }
}

/**
 * host: element to append the canvas to. Options: fog (0..1), intro (auto-wipe path on load).
 * Returns a controller { wipe(points), setFog(v) } or null when the fallback is used.
 */
export function initDew(host, { fog = 0.8, beads = 1, intro = null } = {}) {
  if (!host || !dewSupported()) return null;
  const coarse = matchMedia('(pointer: coarse)').matches || innerWidth < 760;
  // software GL (no GPU): keep the effect but at a fraction of the pixels and half the frame rate
  const soft = softwareGL();
  const lowPower = coarse || soft;
  let renderer;
  try {
    renderer = new Renderer({ dpr: soft ? 0.5 : coarse ? 0.6 : Math.min(devicePixelRatio, 1.25), alpha: false, antialias: false, depth: false });
  } catch { return null; }
  const gl = renderer.gl;
  gl.canvas.setAttribute('aria-hidden', 'true');
  gl.canvas.className = 'window__gl';

  const tri = new Triangle(gl);
  const scene = new Texture(gl, { generateMipmaps: true });
  const blank = () => new RenderTarget(gl, { width: 8, height: 8, depth: false });
  let rtA = blank(), rtB = blank();

  const brush = new Program(gl, {
    vertex, fragment: brushFrag, depthTest: false, depthWrite: false,
    uniforms: { tPrev: { value: rtA.texture }, uA: { value: [0, 0] }, uB: { value: [0, 0] }, uR: { value: 0.05 }, uDecay: { value: 0 }, uAspect: { value: 1 }, uOn: { value: 0 } },
  });
  const brushMesh = new Mesh(gl, { geometry: tri, program: brush });

  const program = new Program(gl, {
    vertex, fragment: windowFrag, depthTest: false, depthWrite: false,
    uniforms: { tScene: { value: scene }, tMask: { value: rtB.texture }, uRes: { value: [1, 1] }, uImg: { value: IMG }, uTime: { value: 0 }, uFog: { value: fog }, uRain: { value: beads }, uBeads: { value: beads } },
  });
  const mesh = new Mesh(gl, { geometry: tri, program });

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h);
    program.uniforms.uRes.value = [w, h];
    brush.uniforms.uAspect.value = w / h;
    const mw = Math.max(64, Math.round(w / 5)), mh = Math.max(64, Math.round(h / 5));
    rtA = new RenderTarget(gl, { width: mw, height: mh, depth: false });
    rtB = new RenderTarget(gl, { width: mw, height: mh, depth: false });
    brush.uniforms.uR.value = coarse ? 0.07 : 0.055;
  }
  resize();

  // pointer to normalised uv (y up); keep the last point so strokes are continuous segments
  const ptr = { x: 0, y: 0, px: 0, py: 0, active: false, moved: false };
  const toUv = (e) => [e.clientX / innerWidth, 1 - e.clientY / innerHeight];
  const onMove = (e) => {
    const [x, y] = toUv(e);
    if (!ptr.active) { ptr.px = x; ptr.py = y; ptr.active = true; }
    ptr.x = x; ptr.y = y; ptr.moved = true;
  };
  const onLeave = () => { ptr.active = false; };
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('pointerdown', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);

  let decayAcc = 0;
  let frame = 0;
  let ready = false;
  const queue = []; // scripted strokes (intro)

  function tick(time, dt) {
    if (!ready || document.hidden) return;
    frame++;
    if (lowPower && frame % 2) return; // 30 fps on phones and software GL
    decayAcc += (dt / 1000) * 0.22;
    let decay = 0;
    if (decayAcc >= 2 / 255) { decay = decayAcc; decayAcc = 0; }

    let seg = null;
    if (queue.length) seg = queue.shift();
    else if (ptr.active && ptr.moved) { seg = [ptr.px, ptr.py, ptr.x, ptr.y]; ptr.px = ptr.x; ptr.py = ptr.y; ptr.moved = false; }

    brush.uniforms.tPrev.value = rtA.texture;
    brush.uniforms.uDecay.value = decay;
    brush.uniforms.uOn.value = seg ? 1 : 0;
    if (seg) { brush.uniforms.uA.value = [seg[0], seg[1]]; brush.uniforms.uB.value = [seg[2], seg[3]]; }
    renderer.render({ scene: brushMesh, target: rtB });
    program.uniforms.tMask.value = rtB.texture;
    [rtA, rtB] = [rtB, rtA];

    program.uniforms.uTime.value = time;
    renderer.render({ scene: mesh });
  }

  // reuse the fallback <img> already in the window, so the photo is fetched once, before load
  const img = host.querySelector('img') || Object.assign(new Image(), { src: SCENE });
  const start = () => {
    // resample to a power-of-two canvas so mipmaps (used for the fog blur) work on WebGL1 too
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
    c.getContext('2d').drawImage(img, 0, 0, 1024, 1024);
    scene.image = c;
    ready = true;
    host.appendChild(gl.canvas);
    document.documentElement.classList.add('dew-on');
    gsap.fromTo(gl.canvas, { opacity: 0 }, { opacity: 1, duration: 1.1, ease: 'power2.out' });
    if (intro) wipe(intro);
  };
  if (img.complete && img.naturalWidth) start(); else img.addEventListener('load', start, { once: true });

  const onResize = () => resize();
  addEventListener('resize', onResize);
  gsap.ticker.add(tick);

  /** Scripted wipe: list of [x,y] in viewport 0..1 (y down), drawn over ~duration seconds */
  function wipe(points, duration = 1.2) {
    const pts = points.map(([x, y]) => [x, 1 - y]);
    const steps = Math.max(2, Math.round(duration * 60));
    const path = [];
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const f = t * (pts.length - 1); const k = Math.min(Math.floor(f), pts.length - 2); const u = f - k;
      const [a, b] = [pts[k], pts[k + 1]];
      path.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
    }
    for (let i = 1; i < path.length; i++) queue.push([...path[i - 1], ...path[i]]);
  }

  return {
    wipe,
    setFog: (v) => gsap.to(program.uniforms.uFog, { value: v, duration: 0.8, ease: 'power2.out' }),
    destroy() { gsap.ticker.remove(tick); removeEventListener('pointermove', onMove); removeEventListener('resize', onResize); },
  };
}
