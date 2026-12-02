import { useMemo, useRef, useEffect, useState } from 'react'
import { sound } from '../sound.js'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js'

/*
  One particle cloud, five shapes. The page tells us which shape to show
  (data-shape on each section). The cloud "prints" itself layer by layer on
  load, like an FDM printer, and gets pushed away by the cursor.
*/

const SHAPES = 7

function sampleMesh(geometry, count, rng) {
  const mesh = new THREE.Mesh(geometry)
  const sampler = new MeshSurfaceSampler(mesh).setRandomGenerator(rng).build()
  const out = new Float32Array(count * 3)
  const p = new THREE.Vector3()
  for (let i = 0; i < count; i++) {
    sampler.sample(p)
    out.set([p.x, p.y, p.z], i * 3)
  }
  geometry.dispose()
  return out
}

function mulberry(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// a microcontroller: die, package, pins and traces running off it
function chip(count, rng) {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const r = rng()
    let x, y, z
    if (r < 0.32) {
      // package body (a thin box)
      x = (rng() - 0.5) * 1.6; y = (rng() - 0.5) * 1.6; z = (rng() - 0.5) * 0.18
    } else if (r < 0.42) {
      // die in the middle
      x = (rng() - 0.5) * 0.6; y = (rng() - 0.5) * 0.6; z = 0.1 + rng() * 0.04
    } else if (r < 0.62) {
      // pins on four sides
      const side = Math.floor(rng() * 4)
      const pin = Math.floor(rng() * 9)
      const along = -0.7 + pin * 0.175 + (rng() - 0.5) * 0.05
      const out_ = 0.8 + rng() * 0.25
      ;[x, y] = side === 0 ? [along, out_] : side === 1 ? [along, -out_] : side === 2 ? [out_, along] : [-out_, along]
      z = (rng() - 0.5) * 0.04
    } else {
      // traces: L-shaped copper lines leaving from pins
      const side = Math.floor(rng() * 4)
      const pin = Math.floor(rng() * 9)
      const along = -0.7 + pin * 0.175
      const len = 0.4 + ((pin * 37) % 7) * 0.12
      const t = rng()
      let a, b
      if (t < 0.6) { a = along; b = 1.05 + t / 0.6 * len }
      else { a = along + ((t - 0.6) / 0.4) * (pin % 2 ? 0.5 : -0.5); b = 1.05 + len }
      ;[x, y] = side === 0 ? [a, b] : side === 1 ? [-a, -b] : side === 2 ? [b, -a] : [-b, a]
      z = -0.08
    }
    out.set([x, y, z], i * 3)
  }
  return out
}

function trophy() {
  const pts = [
    [0, -1.25], [0.62, -1.25], [0.62, -1.1], [0.42, -1.05], [0.4, -0.9], [0.14, -0.82],
    [0.1, -0.4], [0.16, -0.25], [0.45, -0.05], [0.68, 0.3], [0.78, 0.75], [0.8, 1.1], [0.72, 1.12],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  const g = new THREE.LatheGeometry(pts, 64)
  // handles
  const h1 = new THREE.TorusGeometry(0.32, 0.05, 8, 40, Math.PI * 1.1)
  h1.rotateZ(-Math.PI * 0.55); h1.translate(0.8, 0.55, 0)
  const h2 = h1.clone(); h2.rotateY(Math.PI)
  return mergeGeoms([g, h1, h2])
}

function mergeGeoms(list) {
  const pos = []
  const idx = []
  let offset = 0
  for (const g of list) {
    const ng = g.index ? g : g
    const p = ng.attributes.position.array
    pos.push(...p)
    if (ng.index) for (const i of ng.index.array) idx.push(i + offset)
    offset += p.length / 3
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setIndex(idx)
  return geo
}

function galaxy(count, rng) {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const arm = i % 3
    const r = Math.pow(rng(), 0.7) * 1.75
    const a = arm * (Math.PI * 2 / 3) + r * 2.6 + (rng() - 0.5) * 0.5 / (r + 0.3)
    out.set([Math.cos(a) * r, (rng() - 0.5) * 0.12 * (2.2 - r), Math.sin(a) * r], i * 3)
  }
  return out
}

/*
  Robot arm. Every particle belongs to one segment (aSeg) and is stored in that
  segment's local frame. Each frame the IK solver computes one matrix per segment
  and the shader moves the particles with it.
  segments: 0 floor + base, 1 turntable, 2 upper arm, 3 forearm, 4 wrist, 5/6 fingers
*/
export const ARM = { baseY: -1.3, shoulder: 0.42, L1: 1.15, L2: 1.0, L3: 0.5 }

function armParts() {
  const { L1, L2 } = ARM
  const cyl = (r, h, y = h / 2) => { const g = new THREE.CylinderGeometry(r, r, h, 32, 6); g.translate(0, y, 0); return g }
  const box = (w, h, d, y = h / 2) => { const g = new THREE.BoxGeometry(w, h, d, 4, 8, 4); g.translate(0, y, 0); return g }
  const joint = (r, y) => { const g = new THREE.CylinderGeometry(r, r, 0.34, 28, 2); g.rotateX(Math.PI / 2); g.translate(0, y, 0); return g }
  const base = cyl(0.5, 0.16, ARM.baseY - 0.08)
  return [
    // [segment, geometry or 'floor', share of particles]
    [0, 'floor', 0.2],
    [0, base, 0.06],
    [1, mergeGeoms([cyl(0.34, 0.3), joint(0.19, ARM.shoulder)]), 0.12],
    [2, mergeGeoms([box(0.2, L1, 0.24), joint(0.15, L1)]), 0.22],
    [3, box(0.15, L2, 0.18), 0.17],
    [4, mergeGeoms([cyl(0.09, 0.18), box(0.4, 0.06, 0.16, 0.2)]), 0.11],
    [5, box(0.05, 0.26, 0.1), 0.06],
    [6, box(0.05, 0.26, 0.1), 0.06],
  ]
}

function arm(count, rng) {
  const pos = new Float32Array(count * 3)
  const seg = new Float32Array(count)
  let i = 0
  const parts = armParts()
  parts.forEach(([sIdx, geo, share], k) => {
    const n = k === parts.length - 1 ? count - i : Math.round(count * share)
    let pts
    if (geo === 'floor') {
      // dotted rings on the floor, like a lidar map
      pts = new Float32Array(n * 3)
      for (let j = 0; j < n; j++) {
        const ring = 1 + Math.floor(rng() * 7)
        const r = 0.35 + ring * 0.24 + (rng() - 0.5) * 0.02
        const a = rng() * Math.PI * 2
        pts.set([Math.cos(a) * r, ARM.baseY - 0.17, Math.sin(a) * r], j * 3)
      }
    } else pts = sampleMesh(geo, n, rng)
    pos.set(pts, i * 3)
    seg.fill(sIdx, i, i + n)
    i += n
  })
  return { pos, seg }
}

// particles spelling a word, sampled from text drawn on a hidden canvas
function word(count, rng, text = 'HELLO') {
  const W = 1000, H = 260
  const cv = document.createElement('canvas')
  cv.width = W; cv.height = H
  const ctx = cv.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.font = `800 ${H * 0.86}px "Bricolage Grotesque Variable", system-ui, sans-serif`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(text, W / 2, H / 2 + 6, W * 0.96)
  const data = ctx.getImageData(0, 0, W, H).data
  const pts = []
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (data[(y * W + x) * 4 + 3] > 128) pts.push(x, y)
  const out = new Float32Array(count * 3)
  const scale = 3.2 / W
  for (let i = 0; i < count; i++) {
    const k = ((rng() * (pts.length / 2)) | 0) * 2
    out.set([(pts[k] - W / 2) * scale, -(pts[k + 1] - H / 2) * scale, (rng() - 0.5) * 0.18], i * 3)
  }
  return out
}

// a violin with its bow (the hidden easter egg), drawn on a canvas and sampled like the word
function violin(count, rng) {
  const W = 460, H = 1000
  const cv = document.createElement('canvas')
  cv.width = W; cv.height = H
  const c = cv.getContext('2d')
  c.fillStyle = '#fff'
  const ell = (x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill() }
  ell(230, 545, 150, 112)            // upper bout
  ell(230, 850, 178, 135)            // lower bout
  c.fillRect(130, 590, 200, 200)     // waist
  c.fillRect(213, 150, 34, 300)      // neck
  c.fillRect(216, 78, 28, 90)        // pegbox
  ell(230, 58, 34, 34)               // scroll
  c.fillRect(185, 98, 90, 9); c.fillRect(185, 132, 90, 9) // pegs
  c.globalCompositeOperation = 'destination-out'
  ell(392, 690, 92, 78); ell(68, 690, 92, 78) // C-bouts
  ell(230, 58, 12, 12)                        // scroll eye
  c.lineWidth = 9; c.lineCap = 'round'
  ;[[165, 1], [295, -1]].forEach(([x, k]) => { // f-holes
    c.beginPath(); c.moveTo(x - 6 * k, 725); c.bezierCurveTo(x + 18 * k, 760, x - 18 * k, 790, x + 6 * k, 830); c.stroke()
  })
  const data = c.getImageData(0, 0, W, H).data
  const pts = []
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (data[(y * W + x) * 4 + 3] > 128) pts.push(x, y)
  const out = new Float32Array(count * 3)
  const sc = 3.0 / H
  const tilt = -0.42, ca = Math.cos(tilt), sa = Math.sin(tilt)
  const put = (i, x, y, z) => {
    const X = (x - W / 2) * sc, Y = -(y - H / 2) * sc
    out.set([X * ca - Y * sa, X * sa + Y * ca, z], i * 3)
  }
  for (let i = 0; i < count; i++) {
    const r = rng()
    if (r < 0.8) {
      const k = ((rng() * (pts.length / 2)) | 0) * 2
      const inBody = pts[k + 1] > 430
      const z = inBody ? (rng() < 0.5 ? -1 : 1) * (0.06 + rng() * 0.07) : (rng() - 0.5) * 0.08
      put(i, pts[k], pts[k + 1], z)
    } else if (r < 0.9) {
      // four strings, from the pegbox to the tailpiece
      const sIdx = (rng() * 4) | 0
      const y = 150 + rng() * 760
      put(i, 220 + sIdx * 7, y, 0.15 + (y > 760 ? 0 : 0.02))
    } else {
      // the bow crossing the strings near the bridge
      const t = rng()
      const hair = rng() < 0.5 ? 0 : 16
      const x = -40 + t * 560, y = 900 - t * 380 + hair
      put(i, x, y, 0.24)
    }
  }
  return out
}

function buildShapes(count) {
  const rng = mulberry(7)
  const robot = arm(count, rng)
  const head = sampleMesh(new THREE.IcosahedronGeometry(1.35, 24), count, rng)
  const c = chip(count, rng)
  const t = sampleMesh(trophy(), count, rng)
  const g = galaxy(count, rng)
  const hello = word(count, rng)
  const vio = violin(count, rng)
  return { shapes: [robot.pos, head, c, t, g, hello, vio], seg: robot.seg }
}

const vertex = /* glsl */ `
  attribute vec3 p1; attribute vec3 p2; attribute vec3 p3; attribute vec3 p4; attribute vec3 p5; attribute vec3 p6;
  attribute float aRand; attribute float aSeg;
  uniform mat4 uSeg[7];
  uniform float uGrip;
  uniform float uMorph, uTime, uBuild, uSize, uAspect, uMouseF, uScatter, uBeat;
  uniform vec2 uMouse;
  varying float vGlow; varying float vAlpha; varying float vRand;

  float stage(float m, float k){
    float t = clamp((m - k) * 1.7 - aRand * 0.7, 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }

  void main(){
    int si = int(aSeg + 0.5);
    vec3 pos = (uSeg[si] * vec4(position, 1.0)).xyz;
    float armW = 1.0 - stage(uMorph, 0.0);
    // lidar pulse running across the floor rings
    float floorP = (si == 0 && position.y < -1.4) ? 1.0 : 0.0;
    float rr = length(position.xz);
    float wave = fract(uTime * 0.28) * 2.8;
    float lidar = floorP * (1.0 - smoothstep(0.0, 0.14, abs(rr - wave))) * armW;
    // fingers glow when the gripper closes
    float fingers = (si >= 5 ? 1.0 : 0.0) * uGrip * armW * 0.6;
    pos = mix(pos, p1, stage(uMorph, 0.0));
    pos = mix(pos, p2, stage(uMorph, 1.0));
    pos = mix(pos, p3, stage(uMorph, 2.0));
    pos = mix(pos, p4, stage(uMorph, 3.0));
    float helloW = stage(uMorph, 4.0);
    pos = mix(pos, p5, helloW);
    float violinW = stage(uMorph, 5.0);
    pos = mix(pos, p6, violinW);
    // the word ripples like a flag
    float flag = helloW * (1.0 - violinW);
    pos.z += sin(pos.x * 2.6 - uTime * 2.2) * 0.16 * flag;
    pos.y += sin(pos.x * 1.7 + uTime * 1.6) * 0.05 * flag;
    // strings shiver on every note
    pos.x += sin(uTime * 70.0 + aRand * 30.0) * 0.012 * uBeat * violinW;

    // slow organic drift
    float t = uTime * 0.6 + aRand * 40.0;
    pos += 0.018 * vec3(sin(t + pos.y * 3.0), cos(t * 1.3 + pos.x * 3.0), sin(t * 0.7 + pos.z * 3.0));
    // scatter grows a little during morphs
    pos += uScatter * (vec3(fract(aRand * 13.1), fract(aRand * 71.7), fract(aRand * 37.3)) - 0.5) * 0.9;

    // layer-by-layer print: anything above the nozzle height is not printed yet
    float layer = floor(pos.y * 28.0) / 28.0;
    float h = mix(-1.6, 1.7, uBuild);
    vAlpha = step(layer, h);
    vGlow = (1.0 - smoothstep(0.0, 0.12, h - layer)) * step(uBuild, 0.999);
    vGlow = max(vGlow, max(lidar, fingers));
    vGlow = max(vGlow, uBeat * step(0.55, aRand) * violinW);
    vRand = aRand;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vec4 clip = projectionMatrix * mv;

    // cursor pushes particles away in screen space
    vec2 ndc = clip.xy / clip.w;
    vec2 d = ndc - uMouse; d.x *= uAspect;
    float dist = length(d);
    float f = smoothstep(0.38, 0.0, dist) * uMouseF * (1.0 - armW * 0.85) * (1.0 - violinW * 0.85);
    vec2 push = normalize(d + 1e-5) * f * 0.16;
    push.x /= uAspect;
    clip.xy += push * clip.w;
    vGlow = max(vGlow, f * 0.9);

    gl_Position = clip;
    gl_PointSize = uSize * (0.55 + aRand * 0.9) * (1.0 + vGlow * 0.8) / -mv.z;
  }
`

const fragment = /* glsl */ `
  uniform vec3 uColor; uniform vec3 uAccent; uniform float uOpacity; uniform float uDim;
  varying float vGlow; varying float vAlpha; varying float vRand;
  void main(){
    if (vAlpha < 0.5) discard;
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.1, d);
    float accentMix = clamp(vGlow + step(0.93, vRand) * 0.85, 0.0, 1.0);
    vec3 col = mix(uColor, uAccent, accentMix);
    gl_FragColor = vec4(col, a * uOpacity * uDim * (0.55 + 0.45 * vRand + vGlow));
  }
`

function createIK() {
  return { target: new THREE.Vector3(1, 0.2, 1) }
}

const _m = new THREE.Matrix4()
const _v = new THREE.Vector3()
const CUBE = 0.26
const CUBE_REST = -1.3 - 0.17 + CUBE / 2
function solveArm(T, grip, out) {
  const { baseY, shoulder, L1, L2, L3 } = ARM
  const S = new THREE.Vector3(0, baseY + shoulder, 0)
  // yaw so the arm plane faces the target (local +x of the turntable points at it)
  const yaw = Math.atan2(-T.z, T.x)
  // keep the target out of the robot's own body so the arm never folds into itself
  const r = Math.max(0.95, Math.hypot(T.x, T.z))
  const h = Math.max(T.y, baseY + 0.35) - S.y
  // gripper points along the shoulder->target line, tipped slightly downward
  let dr = r, dh = h - 0.25
  const dl = Math.hypot(dr, dh) || 1; dr /= dl; dh /= dl
  let wr = r - dr * L3, wh = h - dh * L3
  let d = Math.hypot(wr, wh)
  const maxD = L1 + L2 - 0.02
  if (d > maxD) { wr *= maxD / d; wh *= maxD / d; d = maxD }
  if (d < 0.35) { wr *= 0.35 / d; wh *= 0.35 / d; d = 0.35 }
  const beta = Math.atan2(wr, wh)
  const gamma = Math.acos(THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1))
  const bend = Math.PI - Math.acos(THREE.MathUtils.clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1))
  const a1 = beta - gamma
  const a2 = a1 + bend
  const a3 = Math.atan2(dr, dh)
  // build the chain (a rotation of -angle around z leans +y toward +x)
  out[0].identity()
  const turn = new THREE.Matrix4().makeTranslation(0, baseY, 0).multiply(_m.makeRotationY(yaw))
  out[1].copy(turn)
  out[2].copy(turn).multiply(_m.makeTranslation(0, shoulder, 0)).multiply(_m.makeRotationZ(-a1))
  out[3].copy(out[2]).multiply(_m.makeTranslation(0, L1, 0)).multiply(_m.makeRotationZ(-(a2 - a1)))
  out[4].copy(out[3]).multiply(_m.makeTranslation(0, L2, 0)).multiply(_m.makeRotationZ(-(a3 - a2)))
  const open = 0.15 - grip * 0.1
  out[5].copy(out[4]).multiply(_m.makeTranslation(open, 0.22, 0))
  out[6].copy(out[4]).multiply(_m.makeTranslation(-open, 0.22, 0))
}

function Points({ theme, shapeRef, ready, reduced }) {
  const { size, viewport } = useThree()
  // phones and portrait tablets share the compact layout (arm centered behind the name)
  const mobile = size.width < 760 || size.width / size.height < 0.85
  const shortLand = size.height < 500 && size.width > size.height
  const count = mobile ? 5000 : 11000
  const built = useMemo(() => buildShapes(count), [count])
  const shapes = built.shapes
  const group = useRef()
  const mouse = useRef({ x: 9, y: 9, tx: 9, ty: 9, f: 0, tf: 0, grip: 0, last: 0 })
  const ik = useRef(createIK())
  const morph = useRef({ v: 0, prev: 0 })
  const spin = useRef({ a: 0, chip: 0 })
  const egg = useRef({ until: 0 })
  // re-read the accent colour if it ever changes at runtime
  const [accentTick, setAccentTick] = useState(0)
  useEffect(() => {
    const on = () => setAccentTick((t) => t + 1)
    window.addEventListener('accent:change', on)
    return () => window.removeEventListener('accent:change', on)
  }, [])
  // the playground: three cubes the arm can grab, throw and stack
  const play = useRef(null)
  if (!play.current) {
    const cube = (x, z, ry) => ({ p: new THREE.Vector3(x, CUBE_REST, z), v: new THREE.Vector3(), r: new THREE.Euler(0, ry, 0), w: new THREE.Vector3(), rest: true })
    play.current = {
      held: -1, want: false, stacked: false, cel: 0,
      tip: new THREE.Vector3(), prevTip: new THREE.Vector3(), vel: new THREE.Vector3(),
      cubes: [cube(1.45, 0.05, 0.4), cube(-1.35, 0.25, -0.3), cube(0.75, -0.75, 0.9)],
    }
  }
  const cubeRefs = useRef([])
  const cubeMats = useMemo(() => [0, 1, 2].map(() => ({
    line: new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }),
    fill: new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }),
  })), [])
  const cubeGeo = useMemo(() => {
    const b = new THREE.BoxGeometry(CUBE, CUBE, CUBE)
    return { box: b, edges: new THREE.EdgesGeometry(b) }
  }, [])

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(shapes[0], 3))
    for (let i = 1; i < SHAPES; i++) g.setAttribute('p' + i, new THREE.BufferAttribute(shapes[i], 3))
    const r = new Float32Array(count)
    const rng = mulberry(42)
    for (let i = 0; i < count; i++) r[i] = rng()
    g.setAttribute('aRand', new THREE.BufferAttribute(r, 1))
    g.setAttribute('aSeg', new THREE.BufferAttribute(built.seg, 1))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4)
    return g
  }, [built, shapes, count])

  const uniforms = useMemo(() => ({
    uMorph: { value: 0 }, uTime: { value: 0 }, uBuild: { value: reduced ? 1 : 0 },
    uSize: { value: 26 }, uAspect: { value: 1 }, uMouse: { value: new THREE.Vector2(9, 9) },
    uMouseF: { value: 0 }, uScatter: { value: 0 }, uOpacity: { value: 1 }, uDim: { value: 1 },
    uColor: { value: new THREE.Color() }, uAccent: { value: new THREE.Color('#ff5a1f') },
    uSeg: { value: Array.from({ length: 7 }, () => new THREE.Matrix4()) }, uGrip: { value: 0 }, uBeat: { value: 0 },
  }), [reduced])

  const material = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vertex, fragmentShader: fragment, uniforms,
    transparent: true, depthWrite: false,
  }), [uniforms])

  useEffect(() => {
    const dark = theme === 'dark'
    uniforms.uColor.value.set(dark ? '#e9e4da' : '#1b1a17')
    const css = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()
    uniforms.uAccent.value.set(css || (dark ? '#ff5a1f' : '#e8440c'))
    material.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending
    uniforms.uOpacity.value = dark ? 0.85 : 0.75
    material.needsUpdate = true
    cubeMats.forEach(({ line, fill }) => {
      line.color.set(uniforms.uAccent.value).offsetHSL(0, 0, dark ? 0.08 : 0); fill.color.set(uniforms.uAccent.value)
      line.blending = fill.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending
      line.needsUpdate = fill.needsUpdate = true
    })
  }, [theme, material, uniforms, cubeMats, accentTick])

  // hidden extra: the violin (Konami code or the terminal's `violin` command)
  useEffect(() => {
    const on = (e) => { egg.current.until = performance.now() + (e.detail?.ms || 9000) }
    const beat = () => { uniforms.uBeat.value = 1 }
    window.addEventListener('egg:violin', on)
    window.addEventListener('egg:beat', beat)
    return () => { window.removeEventListener('egg:violin', on); window.removeEventListener('egg:beat', beat) }
  }, [uniforms])

  useEffect(() => {
    const ms = mouse.current
    const setXY = (e) => {
      ms.tx = (e.clientX / window.innerWidth) * 2 - 1
      ms.ty = -(e.clientY / window.innerHeight) * 2 + 1
      ms.last = performance.now()
    }
    const move = (e) => { if (e.pointerType === 'touch') return; ms.touch = false; setXY(e); ms.tf = 1 }
    const leave = () => { ms.tf = 0 }
    const down = (e) => {
      if (e.pointerType === 'touch') {
        // touch: tap a cube to grab it, tap somewhere else to carry it there and drop it
        if (window.scrollY > window.innerHeight * 0.6) return
        ms.touch = true; setXY(e)
        const now = performance.now()
        if (play.current.held >= 0) ms.releaseAt = now + 800
        else ms.latch = now + 1300
        return
      }
      ms.grip = 1
    }
    const up = () => { ms.grip = 0 }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up); document.removeEventListener('pointerleave', leave)
    }
  }, [])

  useFrame((state, dt) => {
    dt = Math.min(dt, 0.05)
    const u = uniforms
    u.uTime.value += dt
    u.uAspect.value = size.width / size.height
    const now = performance.now()
    const target = now < egg.current.until ? 6 : shapeRef.current
    const isHello = Math.abs(target - 5) < 0.5
    const isViolin = target > 5.5
    u.uBeat.value *= Math.exp(-dt * 5)
    // smaller points for the HELLO word on phones so the letters stay readable instead of clumping
    const sizeT = isViolin ? (mobile ? 11 : 15) : mobile ? (isHello ? 12 : 20) : 26
    u.uSize.value += (sizeT * Math.min(window.devicePixelRatio, 2) - u.uSize.value) * (1 - Math.exp(-dt * 2))

    if (ready && u.uBuild.value < 1) u.uBuild.value = Math.min(1, u.uBuild.value + dt * 0.42)

    const m = morph.current
    m.v += (target - m.v) * (1 - Math.exp(-dt * 2.2))
    u.uMorph.value = m.v
    // scatter while morphing
    const moving = Math.min(1, Math.abs(target - m.v) * 2.5)
    u.uScatter.value += (moving * 0.5 - u.uScatter.value) * (1 - Math.exp(-dt * 4))

    const ms = mouse.current
    ms.x += (ms.tx - ms.x) * (1 - Math.exp(-dt * 8))
    ms.y += (ms.ty - ms.y) * (1 - Math.exp(-dt * 8))
    ms.f += (ms.tf - ms.f) * (1 - Math.exp(-dt * 3))
    u.uMouse.value.set(ms.x, ms.y)
    u.uMouseF.value = ms.f

    const g = group.current
    // placement: centered on the hero, off to the side elsewhere (desktop only)
    const side = isViolin ? (mobile ? 0 : viewport.width * 0.2) : isHello ? (mobile ? 0 : viewport.width * 0.22) : mobile ? (target > 0.5 ? 0 : viewport.width * 0.12) : viewport.width * (target > 0.5 ? 0.24 : shortLand ? 0.26 : 0.1)
    g.position.x += (side - g.position.x) * (1 - Math.exp(-dt * 2))
    const scale = isViolin ? (mobile ? 0.8 : 1.1) : isHello ? (mobile ? 0.8 : 1.0) : mobile ? (target > 0.5 ? 0.85 : 0.62) : 1.15
    // on phones the arm sits in the upper part of the hero, behind the name
    const lift = isViolin ? (mobile ? 0.25 : 0.05) : isHello ? (mobile ? 0.45 : 0.95) : mobile && target < 0.5 ? 0.55 : 0
    g.position.y += (lift - g.position.y) * (1 - Math.exp(-dt * 2))
    g.scale.setScalar(g.scale.x + (scale - g.scale.x) * (1 - Math.exp(-dt * 2)))
    // fade back behind the content outside the hero
    const inHero = window.scrollY < window.innerHeight * 0.6
    const dimT = isViolin ? (mobile ? 0.7 : 0.8) : inHero ? (mobile ? 0.7 : 1) : isHello ? (mobile ? 0.22 : 0.8) : mobile ? 0.3 : theme === 'light' ? 0.35 : 0.5
    u.uDim.value += (dimT - u.uDim.value) * (1 - Math.exp(-dt * 2.5))
    if (!reduced) {
      // the chip faces the camera and sways instead of spinning
      const sp = spin.current
      // the arm and the chip face the camera instead of spinning
      const isChip = Math.abs(target - 2) < 0.5 || target > 4.5 ? 1 : 0
      const isWord = target > 4.5 ? 1 : 0
      sp.word = (sp.word ?? 0) + (isWord - (sp.word ?? 0)) * (1 - Math.exp(-dt * 2))
      const isArm = target < 0.5 ? 1 : 0
      sp.chip += (isChip - sp.chip) * (1 - Math.exp(-dt * 2))
      sp.arm = (sp.arm ?? 1) + (isArm - (sp.arm ?? 1)) * (1 - Math.exp(-dt * 2))
      const hold = Math.max(sp.chip, sp.arm)
      sp.a += dt * 0.12 * (1 - hold)
      const sway = sp.chip * Math.sin(u.uTime.value * 0.5) * (0.45 - sp.word * 0.3) + sp.arm * (-0.35 + Math.sin(u.uTime.value * 0.3) * 0.12)
      const faced = Math.round(sp.a / (Math.PI * 2)) * Math.PI * 2 + sway / Math.max(hold, 1e-3)
      g.rotation.y = sp.a + (faced - sp.a) * hold
      const tilt = 0.15 - (sp.chip - sp.word) * 0.45 - sp.word * 0.15 - sp.arm * 0.1
      // the mouse rests at (9, 9) when there is no cursor (phones): no tilt from it then
      const off = Math.abs(ms.x) > 1.5 || Math.abs(ms.y) > 1.5
      const tx0 = off ? 0 : ms.x, ty0 = off ? 0 : ms.y
      g.rotation.x += (tilt + ty0 * 0.15 - g.rotation.x) * (1 - Math.exp(-dt * 2))
      g.rotation.z += (-tx0 * 0.08 - g.rotation.z) * (1 - Math.exp(-dt * 2))
    }

    // inverse kinematics: the gripper reaches for the cursor
    // (on touch screens, or when the mouse rests, it follows a slow figure-eight instead)
    const P = play.current
    const idle = now - ms.last > (ms.touch && P.held >= 0 ? 8000 : 2500)
    const t = u.uTime.value
    const armVis = THREE.MathUtils.clamp(1 - m.v * 2, 0, 1) * (u.uBuild.value > 0.97 ? 1 : 0)
    const active = inHero && armVis > 0.5
    // what the visitor wants the gripper to do
    let want
    if (ms.touch) {
      if (ms.releaseAt && now > ms.releaseAt) { ms.hold = false; ms.releaseAt = 0 }
      want = !!ms.hold || now < (ms.latch || 0)
    } else want = ms.grip > 0
    want = want && active
    const wander = [Math.sin(t * 0.45) * 0.9, Math.sin(t * 0.9) * 0.35 + 0.15]
    const tx = idle ? wander[0] : ms.x
    const ty = idle ? wander[1] : ms.y
    const ray = new THREE.Vector3(tx, ty, 0.5).unproject(state.camera).sub(state.camera.position).normalize()
    const dist = (0.3 - state.camera.position.z) / ray.z
    const world = state.camera.position.clone().add(ray.multiplyScalar(dist))
    g.updateMatrixWorld()
    const local = g.worldToLocal(world)
    const sol = ik.current
    sol.target.lerp(local, 1 - Math.exp(-dt * 5))
    const grip = want || P.held >= 0 ? 1 : idle && !ms.touch ? (Math.sin(t * 0.9) > 0.85 ? 1 : 0) : 0
    u.uGrip.value += (grip - u.uGrip.value) * (1 - Math.exp(-dt * 10))
    solveArm(sol.target, u.uGrip.value, u.uSeg.value)

    // ── playground ──
    P.tip.set(0, 0.3, 0).applyMatrix4(u.uSeg.value[4])
    _v.copy(P.tip).sub(P.prevTip).divideScalar(Math.max(dt, 1e-3))
    P.vel.lerp(_v, 0.35)
    P.prevTip.copy(P.tip)
    sound.servo(active ? P.vel.length() * 0.35 : 0)
    if (want && !P.want) sound.grip()
    if (!want && P.want) sound.release()

    // grab the cube under the cursor / finger, or the one right at the gripper
    if (want && P.held < 0) {
      let best = -1, bs = 1
      P.cubes.forEach((c, k) => {
        _v.copy(c.p); g.localToWorld(_v); _v.project(state.camera)
        const sd = Math.hypot((_v.x - ms.tx) * (size.width / size.height), _v.y - ms.ty) / 0.17
        const score = Math.min(sd, c.p.distanceTo(P.tip) / 0.45)
        if (score < bs) { bs = score; best = k }
      })
      if (best >= 0) {
        P.held = best
        P.cubes[best].rest = false
        if (ms.touch) ms.hold = true
      }
    }
    // let go: the cube keeps the gripper's velocity, so it can be thrown
    if (P.held >= 0 && !want) {
      const c = P.cubes[P.held]
      c.v.copy(P.vel).multiplyScalar(0.9).clampLength(0, 6)
      c.w.set((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 8)
      P.held = -1
    }
    P.want = want

    const cubes = P.cubes
    cubes.forEach((c, k) => {
      if (k === P.held) {
        c.p.lerp(P.tip, 1 - Math.exp(-dt * 16))
        c.v.set(0, 0, 0)
        c.r.x += (0 - c.r.x) * (1 - Math.exp(-dt * 6)); c.r.z += (0 - c.r.z) * (1 - Math.exp(-dt * 6)); c.r.y += dt * 1.2
        return
      }
      // what is under this cube: the floor or the top of another cube
      let sup = CUBE_REST
      cubes.forEach((o, j) => {
        if (j === k || j === P.held) return
        if (Math.hypot(o.p.x - c.p.x, o.p.z - c.p.z) < CUBE * 0.85 && o.p.y < c.p.y - CUBE * 0.4) sup = Math.max(sup, o.p.y + CUBE)
      })
      if (c.rest) {
        if (c.p.y > sup + 0.02) c.rest = false
        else { c.p.y = sup; c.r.x *= 0.85; c.r.z *= 0.85; return }
      }
      c.v.y -= 7 * dt
      c.p.addScaledVector(c.v, dt)
      c.r.x += c.w.x * dt; c.r.y += c.w.y * dt; c.r.z += c.w.z * dt
      if (c.p.y <= sup) {
        c.p.y = sup
        const impact = -c.v.y
        if (impact > 0.7) { sound.thud(impact / 5); c.v.y = impact * 0.38 } else c.v.y = 0
        c.v.x *= 0.7; c.v.z *= 0.7; c.w.multiplyScalar(0.55)
        if (impact <= 0.7 && Math.hypot(c.v.x, c.v.z) < 0.08) c.rest = true
      }
      // stay on the lidar floor and out of the robot's base
      const r = Math.hypot(c.p.x, c.p.z)
      if (r > 2.15) { c.p.x *= 2.15 / r; c.p.z *= 2.15 / r; c.v.x *= -0.5; c.v.z *= -0.5 }
      if (r < 0.62 && c.p.y < CUBE_REST + 0.5) { c.p.x *= 0.62 / (r || 1); c.p.z *= 0.62 / (r || 1); c.v.x *= -0.4; c.v.z *= -0.4 }
    })
    // cubes side by side push each other apart
    for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) {
      if (a === P.held || b === P.held) continue
      const A = cubes[a].p, B = cubes[b].p
      const dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz)
      if (d < CUBE * 0.95 && Math.abs(A.y - B.y) < CUBE * 0.7) {
        const push = (CUBE * 0.95 - d) / 2 / (d || 1)
        A.x -= dx * push; A.z -= dz * push; B.x += dx * push; B.z += dz * push
      }
    }
    // three in a stack: celebrate
    const top = P.held < 0 ? cubes.find((c) => c.rest && c.p.y > CUBE_REST + CUBE * 1.7) : null
    if (top && !P.stacked && now - P.cel > 6000) {
      P.stacked = true; P.cel = now
      sound.success()
      _v.copy(top.p); g.localToWorld(_v); _v.project(state.camera)
      window.dispatchEvent(new CustomEvent('sparks:burst', { detail: { x: (_v.x + 1) / 2 * size.width, y: (1 - _v.y) / 2 * size.height, big: true } }))
      window.dispatchEvent(new CustomEvent('toast', { detail: 'Three-cube tower! You would make a fine robot operator.' }))
    }
    if (!top) P.stacked = false

    cubes.forEach((c, k) => {
      const o = cubeRefs.current[k]
      if (!o) return
      o.visible = armVis > 0.01
      o.position.copy(c.p); o.rotation.copy(c.r)
      const vis = armVis * Math.min(1, u.uDim.value * 1.1)
      cubeMats[k].line.opacity = vis * 0.95
      cubeMats[k].fill.opacity = vis * (k === P.held ? 0.4 : 0.13 + 0.05 * Math.sin(t * 2 + k * 2))
    })
  })

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} />
      {[0, 1, 2].map((k) => (
        <group key={k} ref={(el) => { cubeRefs.current[k] = el }} visible={false}>
          <lineSegments geometry={cubeGeo.edges} material={cubeMats[k].line} />
          <mesh geometry={cubeGeo.box} material={cubeMats[k].fill} />
        </group>
      ))}
    </group>
  )
}

export default function Sculpture({ theme, shapeRef, ready, reduced }) {
  return (
    <div className="sculpture" aria-hidden="true">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5.2], fov: 45 }}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      >
        <Points theme={theme} shapeRef={shapeRef} ready={ready} reduced={reduced} />
      </Canvas>
    </div>
  )
}
