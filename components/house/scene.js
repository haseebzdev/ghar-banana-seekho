/* 3D ghar: 25 x 45 foot ka 5 marla plot, 6 marhalon mein banta hai.
   0 plot, 1 neev, 2 pillars, 3 deewarein, 4 lenter, 5 tayyar ghar.
   Har tukray ka apna start time hai, is liye progress (0 se 5) aage peeche dono taraf chalti hai. */
import {
  ACESFilmicToneMapping, BoxGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight, Euler, Group,
  HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera,
  Quaternion, Scene, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer,
} from "three";

const W = 25, D = 45;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
// chhota sa "random" jo har dafa ek jaisa rahe
const rand = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

const WALLS = [
  // x0, y0, x1, y1, oonchai (foot). Samne ki deewarein neechi hain taake kamray nazar aayen.
  [0.4, 4, 24.6, 4, 9.5],
  [0.4, 4, 0.4, 33, 9.5],
  [24.6, 4, 24.6, 13, 6.5], [24.6, 13, 24.6, 33, 3],
  [0.4, 33, 9, 33, 3], [14, 33, 24.6, 33, 3],
  [0.4, 17, 9.5, 17, 7.5], [13, 17, 24.6, 17, 6.5],
  [13, 4, 13, 17, 7.5],
  [14, 17, 14, 21, 6], [14, 25, 14, 33, 4],
  [18.5, 4, 18.5, 11, 6.5], [18.5, 11, 21.5, 11, 6.5],
];
const COLUMNS = [];
for (const x of [0.6, 13, 24.4]) for (const y of [4, 17, 33]) COLUMNS.push([x, y]);
COLUMNS.push([0.8, 42], [24.2, 42]);

export function createHouse(canvas, { stage = 0, onFrame, interactive = true, quality = 1 } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 10, 400);
  scene.add(new HemisphereLight(0xdfe9ff, 0x5b4a3a, 1.5));
  const sun = new DirectionalLight(0xffe2b8, 3.6);
  sun.position.set(-26, 52, 38);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048 * quality, 2048 * quality);
  Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 5, far: 130 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.06;
  scene.add(sun);
  const rim = new DirectionalLight(0x7fa6ff, 0.9);
  rim.position.set(40, 18, -30);
  scene.add(rim);

  const root = new Group();
  root.position.set(-W / 2, 0, -D / 2);
  const pivot = new Group();
  pivot.add(root);
  scene.add(pivot);

  const mat = (color, o = {}) => new MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...o });
  const M = {
    base: mat(0x24385a), soil: mat(0x9c8468), dirt: mat(0x7b5b41), road: mat(0x4b5566), pave: mat(0xcfc9bc),
    concrete: mat(0xb9b8b2), concreteDark: mat(0x9a9a95), brick: mat(0xffffff, { roughness: 0.95 }),
    steel: mat(0x8d5a3a, { metalness: 0.55, roughness: 0.5 }), ply: mat(0xd0a366), prop: mat(0xe9b32a),
    plaster: mat(0xf4f0e6), plaster2: mat(0xded7c8), clad: mat(0x9c4331), black: mat(0x1d232c, { roughness: 0.5 }),
    glass: mat(0x3f5f80, { roughness: 0.15, metalness: 0.15 }),
    rail: mat(0x9fb4c8, { roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.45 }), wood: mat(0x8a5733), solar: mat(0x14264a, { roughness: 0.25, metalness: 0.5 }), tank: mat(0x2f6db3),
    leaf: mat(0x4f7f45), leaf2: mat(0x6a9a52), trunk: mat(0x6b4a30), sand: mat(0xdcb87f), crush: mat(0x8c9199), bag: mat(0xd9d4c5), white: mat(0xffffff),
  };
  const box = new BoxGeometry(1, 1, 1);

  /* ---- animation ka hisaab ----
     part = { from, dur, until, apply(k) } , k: 0 = nahi hai, 1 = apni jagah par */
  const parts = [];
  const place = (mesh, x0, z0, y0, x1, z1, y1) => {
    mesh.scale.set(x1 - x0, z1 - z0, y1 - y0);
    mesh.position.set((x0 + x1) / 2, (z0 + z1) / 2, (y0 + y1) / 2);
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  };
  // mode: "drop" upar se girta hai, "rise" zameen se uthta hai, "stretch" x taraf phailta hai
  const block = (m, dims, from, dur = 0.3, mode = "rise", until = 99) => {
    const mesh = place(new Mesh(box, m), ...dims);
    if (from <= 0 && until === 99) return mesh;
    const p = mesh.position.clone(), s = mesh.scale.clone();
    parts.push({ from, dur, until, apply(k) {
      mesh.visible = k > 0.002;
      if (!mesh.visible) return;
      if (mode === "rise") { mesh.scale.y = Math.max(s.y * k, 0.001); mesh.position.y = p.y - s.y / 2 + mesh.scale.y / 2; }
      else if (mode === "stretch") { mesh.scale.x = Math.max(s.x * k, 0.001); mesh.position.x = p.x - s.x / 2 + mesh.scale.x / 2; }
      else { mesh.position.y = p.y + (1 - k) * 9; mesh.scale.copy(s).multiplyScalar(0.4 + 0.6 * k); }
    } });
    return mesh;
  };
  const instanced = (geo, m, list) => {
    // list: { p:Vector3, s:Vector3, q?:Quaternion, from, dur, until, drop, color }
    const im = new InstancedMesh(geo, m, list.length);
    im.castShadow = im.receiveShadow = true;
    im.frustumCulled = false;
    const mtx = new Matrix4(), p = new Vector3(), s = new Vector3(), q0 = new Quaternion();
    list.forEach((it, i) => it.color && im.setColorAt(i, it.color));
    root.add(im);
    parts.push({ update(t) {
      list.forEach((it, i) => {
        const k = easeOut(clamp((t - it.from) / it.dur)) * (1 - clamp((t - (it.until ?? 99)) / 0.18));
        p.copy(it.p); p.y += (1 - k) * (it.drop ?? 5);
        s.copy(it.s).multiplyScalar(k < 0.002 ? 0 : 0.35 + 0.65 * k);
        im.setMatrixAt(i, mtx.compose(p, it.q ?? q0, s));
      });
      im.instanceMatrix.needsUpdate = true;
    } });
    return im;
  };

  /* ---- plot (maquette ka base) ---- */
  place(new Mesh(box, M.base), -5, -2.2, -4, W + 5, -0.5, D + 9);
  place(new Mesh(box, M.soil), -0.8, -0.5, -0.8, W + 0.8, 0, D + 0.8);
  place(new Mesh(box, M.road), -5, -0.5, D + 3, W + 5, -0.3, D + 9);
  for (let i = 0; i < 5; i++) place(new Mesh(box, M.white), -3 + i * 7, -0.3, D + 5.85, 0 + i * 7, -0.27, D + 6.15);
  // chooney ki lines
  for (const [x0, y0, x1, y1] of WALLS) block(M.white, [Math.min(x0, x1) - 0.15, 0, Math.min(y0, y1) - 0.15, Math.max(x0, x1) + 0.15, 0.05, Math.max(y0, y1) + 0.15], -1, 1, "rise", 1.6);
  const pegs = [[0, 0], [W, 0], [0, D], [W, D]];
  pegs.forEach(([x, y]) => block(M.prop, [x - 0.25, 0, y - 0.25, x + 0.25, 3, y + 0.25], -1, 1, "rise", 1.7));

  /* ---- neev ---- */
  WALLS.forEach(([x0, y0, x1, y1], i) => {
    const a = [Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)];
    block(M.dirt, [a[0] - 1.1, 0, a[1] - 1.1, a[2] + 1.1, 0.12, a[3] + 1.1], 0.05 + i * 0.03, 0.25, "stretch");
    block(M.concrete, [a[0] - 0.75, 0, a[1] - 0.75, a[2] + 0.75, 0.7, a[3] + 0.75], 0.42 + i * 0.03, 0.22);
  });
  COLUMNS.forEach(([x, y], i) => block(M.concreteDark, [x - 1.5, 0, y - 1.5, x + 1.5, 0.95, y + 1.5], 0.5 + i * 0.03, 0.2, "drop"));

  /* ---- plinth aur pillars ---- */
  block(M.concrete, [-0.2, 0, 3.4, W + 0.2, 1.3, 33.8], 1.05, 0.3);
  block(M.pave, [0, 0, 33.8, W, 0.5, D], 1.2, 0.3);
  COLUMNS.forEach(([x, y], i) => block(M.concrete, [x - 0.55, 1, y - 0.55, x + 0.55, 10.8, y + 0.55], 1.35 + i * 0.035, 0.3));
  const bars = [];
  COLUMNS.forEach(([x, y], i) => { for (const dx of [-0.32, 0.32]) for (const dy of [-0.32, 0.32])
    bars.push({ p: new Vector3(x + dx, 12, y + dy), s: new Vector3(1, 2.8, 1), from: 1.6 + i * 0.03, dur: 0.15, drop: 4, until: 4.15 }); });
  const rod = new CylinderGeometry(0.075, 0.075, 1, 6);
  instanced(rod, M.steel, bars);

  /* ---- eentein ---- */
  const bricks = [];
  const L = 1.5, H = 0.5, T = 0.72;
  const tones = [0xb55a42, 0xa64e38, 0xc26d52, 0x9b4735, 0xad5b47].map((c) => new Color(c));
  const maxH = 9.5;
  WALLS.forEach(([x0, y0, x1, y1, h], wi) => {
    const alongX = y0 === y1;
    const a = alongX ? Math.min(x0, x1) : Math.min(y0, y1), b = alongX ? Math.max(x0, x1) : Math.max(y0, y1);
    const rows = Math.round(h / H);
    for (let r = 0; r < rows; r++) {
      let c = a - (r % 2 ? L / 2 : 0);
      while (c < b - 0.05) {
        const s0 = Math.max(c, a), s1 = Math.min(c + L, b);
        if (s1 - s0 > 0.12) {
          const mid = (s0 + s1) / 2, i = bricks.length;
          bricks.push({
            p: new Vector3(alongX ? mid : x0, 1.3 + r * H + H / 2, alongX ? y0 : mid),
            s: alongX ? new Vector3(s1 - s0 - 0.07, H - 0.06, T) : new Vector3(T, H - 0.06, s1 - s0 - 0.07),
            from: 2.02 + (r * H / maxH) * 0.72 + ((mid - a) / (b - a)) * 0.05 + (wi % 4) * 0.02,
            dur: 0.12, drop: 4, until: 4.55, color: tones[Math.floor(rand(i) * tones.length)],
          });
        }
        c += L;
      }
    }
  });
  instanced(box, M.brick, bricks);

  /* ---- site ka saman ---- */
  const cone = (m, x, y, r, h, from) => {
    const g = new Mesh(new ConeGeometry(r, h, 18), m);
    g.castShadow = g.receiveShadow = true; root.add(g);
    parts.push({ from, dur: 0.3, until: 4.05, apply(k) { g.visible = k > 0.002; g.scale.setScalar(Math.max(k, 0.001)); g.position.set(x, 0.4 + (h * k) / 2, y); } });
  };
  cone(M.sand, 5.5, 38.3, 3, 2.4, 0.5);
  cone(M.crush, 11.3, 39.6, 2.3, 1.8, 0.7);
  const stack = [];
  for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) for (let z = 0; z < 3; z++)
    stack.push({ p: new Vector3(17 + x * 1.55, 0.8 + y * 0.52, 37 + z * 0.8), s: new Vector3(1.45, 0.46, 0.72), from: 0.8 + y * 0.05 + x * 0.02, dur: 0.15, drop: 4, until: 2.2 + (4 - y) * 0.13, color: tones[(x + y + z) % 5] });
  instanced(box, M.brick, stack);
  const bags = [];
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3 - (y > 1 ? 1 : 0); x++)
    bags.push({ p: new Vector3(17.6 + x * 2.1 + y * 0.35, 0.85 + y * 0.62, 41.2), s: new Vector3(1.95, 0.58, 1.3), from: 1 + y * 0.08 + x * 0.03, dur: 0.18, drop: 4, until: 4 });
  instanced(box, M.bag, bags);

  /* ---- lenter: aadha dala hua, aadha sariya nazar aata hua ---- */
  const propsList = [];
  for (let x = 3; x < W; x += 4.8) for (let y = 19.5; y < 33; y += 4.3)
    propsList.push({ p: new Vector3(x, 5.9, y), s: new Vector3(1.6, 9.3, 1.6), from: 3.02 + rand(x * y) * 0.12, dur: 0.14, drop: 6, until: 4.1 });
  instanced(rod, M.prop, propsList);
  block(M.ply, [-0.2, 10.55, 24.8, W + 0.2, 10.75, 33.6], 3.12, 0.2, "stretch", 4.35);
  const mesh = [];
  for (let x = 0.4; x < W; x += 1.22) mesh.push({ p: new Vector3(x, 11, 25.6), s: new Vector3(1.2, 16.4, 1.2), q: new Quaternion().setFromEuler(new Euler(Math.PI / 2, 0, 0)), from: 3.28 + x * 0.007, dur: 0.12, drop: 5, until: 4.35 });
  for (let y = 17.8; y < 33.6; y += 1.22) mesh.push({ p: new Vector3(W / 2, 11.15, y), s: new Vector3(1.2, W, 1.2), q: new Quaternion().setFromEuler(new Euler(0, 0, Math.PI / 2)), from: 3.42 + (y - 17) * 0.008, dur: 0.12, drop: 5, until: 4.35 });
  instanced(rod, M.steel, mesh);
  block(M.concrete, [-0.4, 10.8, 3, W + 0.4, 11.45, 17.6], 3.62, 0.34, "stretch", 4.5);

  /* ---- tayyar ghar ---- */
  const F = (m, dims, d, dur = 0.25, mode = "rise") => block(m, dims, 4 + d, dur, mode);
  F(M.plaster, [0, 1.3, 3.6, W, 11.4, 33.4], 0.1, 0.35);
  F(M.plaster2, [-0.7, 11.4, 3, W + 0.7, 12.1, 42.6], 0.34, 0.2, "stretch");
  F(M.plaster, [0, 12.1, 3.6, W, 21.6, 28.5], 0.42, 0.28);
  F(M.plaster2, [-0.7, 21.6, 3, W + 0.7, 22.3, 30.5], 0.6, 0.18, "stretch");
  // front ki cladding aur khirkiyan
  F(M.clad, [15.5, 1.3, 33.4, W, 11.4, 33.75], 0.5, 0.2);
  F(M.clad, [0.0, 12.1, 28.5, 7.5, 21.6, 28.9], 0.62, 0.2);
  const win = (x0, z0, x1, z1, y, d) => {
    F(M.black, [x0 - 0.25, z0 - 0.25, y, x1 + 0.25, z1 + 0.25, y + 0.2], d, 0.12, "drop");
    F(M.glass, [x0, z0, y + 0.1, x1, z1, y + 0.28], d + 0.03, 0.12, "drop");
    const mid = (x0 + x1) / 2;
    F(M.black, [mid - 0.1, z0, y + 0.2, mid + 0.1, z1, y + 0.36], d + 0.05, 0.1, "drop");
  };
  win(17.3, 3.4, 23.2, 9, 33.7, 0.66);
  win(10, 13.6, 16, 20, 28.45, 0.7);
  win(18, 13.6, 23.4, 20, 28.45, 0.72);
  win(2.2, 14.6, 5.4, 20, 28.85, 0.74);
  const side = (y0, z0, y1, z1, d) => {
    F(M.black, [W - 0.02, z0 - 0.25, y0 - 0.25, W + 0.2, z1 + 0.25, y1 + 0.25], d, 0.12, "drop");
    F(M.glass, [W + 0.1, z0, y0, W + 0.28, z1, y1], d + 0.03, 0.12, "drop");
  };
  side(8, 4, 13, 9, 0.68); side(20, 4, 27, 9, 0.7); side(8, 14.5, 13, 19.5, 0.74); side(18.5, 14.5, 23.5, 19.5, 0.76);
  // darwaza
  F(M.wood, [9.2, 1.3, 33.4, 13.4, 9.3, 33.75], 0.68, 0.14);
  F(M.black, [12.6, 4.8, 33.75, 12.8, 5.8, 33.95], 0.76, 0.1);
  F(M.plaster2, [8.4, 0.5, 33.8, 14.2, 1.1, 35.6], 0.6, 0.12);
  // terrace ki railing
  F(M.rail, [0.2, 12.1, 42, W - 0.2, 14.8, 42.15], 0.74, 0.14);
  F(M.black, [0, 14.8, 41.95, W, 15.05, 42.2], 0.8, 0.12, "stretch");
  // chhat
  F(M.plaster, [-0.4, 22.3, 3.2, W + 0.4, 24.3, 3.9], 0.72, 0.12);
  F(M.plaster, [-0.4, 22.3, 3.2, 0.3, 24.3, 29.6], 0.72, 0.12);
  F(M.plaster, [W - 0.3, 22.3, 3.2, W + 0.4, 23.6, 29.6], 0.74, 0.12);
  F(M.plaster, [-0.4, 22.3, 28.9, W + 0.4, 23.6, 29.6], 0.74, 0.12);
  F(M.plaster, [1, 22.3, 4.5, 9.5, 30, 12], 0.76, 0.16);
  F(M.plaster2, [0.5, 30, 4, 10, 30.5, 12.5], 0.84, 0.1, "stretch");
  const tank = new Mesh(new CylinderGeometry(1.9, 1.9, 4, 24), M.tank);
  tank.castShadow = true; root.add(tank);
  parts.push({ from: 4.8, dur: 0.12, until: 99, apply(k) { tank.visible = k > 0.002; tank.position.set(5.2, 32.5 + (1 - k) * 6, 8); } });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    const pan = new Mesh(box, M.solar);
    pan.scale.set(3.9, 0.18, 6.6); pan.rotation.x = 0.26; pan.castShadow = true; root.add(pan);
    parts.push({ from: 4.78 + (i + j) * 0.03, dur: 0.12, until: 99, apply(k) { pan.visible = k > 0.002; pan.position.set(13.2 + i * 4.2, 25.6 + (1 - k) * 6, 11 + j * 8.4); } });
  }
  // charon taraf ki deewar aur gate
  F(M.plaster, [-0.4, 0, 33.6, 0.3, 6, D + 0.4], 0.5, 0.2);
  F(M.plaster, [W - 0.3, 0, 33.6, W + 0.4, 6, D + 0.4], 0.5, 0.2);
  F(M.plaster, [-0.4, 0, D - 0.3, 4, 6, D + 0.4], 0.56, 0.18);
  F(M.clad, [4, 0, D - 0.4, 5.4, 7.2, D + 0.6], 0.6, 0.16);
  F(M.clad, [18.6, 0, D - 0.4, 20, 7.2, D + 0.6], 0.6, 0.16);
  F(M.plaster, [20, 0, D - 0.3, W + 0.4, 6, D + 0.4], 0.58, 0.18);
  for (let i = 0; i < 7; i++) F(M.black, [5.5, 0.7 + i * 0.86, D - 0.05, 18.5, 1.32 + i * 0.86, D + 0.15], 0.66 + i * 0.015, 0.14, "stretch");
  // darakht
  const tree = (x, y, s, d) => {
    const g = new Group();
    const t = new Mesh(new CylinderGeometry(0.22, 0.32, 5, 8), M.trunk); t.position.y = 2.5; g.add(t);
    [[0, 6.6, 0, 2.3, M.leaf], [1.2, 5.6, 0.6, 1.6, M.leaf2], [-1.2, 5.8, -0.4, 1.7, M.leaf]].forEach(([a, b, c, r, m]) => { const l = new Mesh(new SphereGeometry(r, 14, 10), m); l.position.set(a, b, c); g.add(l); });
    g.traverse((o) => { o.castShadow = true; }); g.position.set(x, -0.5, y); root.add(g);
    parts.push({ from: 4 + d, dur: 0.18, until: 99, apply(k) { g.visible = k > 0.002; g.scale.setScalar(Math.max(k * s, 0.001)); } });
  };
  tree(-3, 41, 1.05, 0.78); tree(W + 3, 30, 0.9, 0.82); tree(-3, 12, 0.85, 0.8);

  /* ---- camera, ghumana, render ---- */
  let progress = stage, target = stage, yaw = 0, yawTarget = 0, raf = 0, last = 0, visible = true, dead = false, lastBuilt = -1;
  const look = new Vector3(0, 4.5, 1.5), dir = new Vector3(0.62, 0.62, 0.86).normalize();
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality < 1 ? 1.75 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    aim();
    kick();
  }
  // ghar hamesha poora frame mein rahe; aakhri marhale par camera thora peeche aur upar jata hai
  function aim() {
    const up = clamp(progress - 4), v = Math.tan((camera.fov * Math.PI) / 360);
    look.y = -2.2 + clamp(progress - 1) * 3.4 + up * 8.6;
    camera.position.copy(look).addScaledVector(dir, Math.max((24 + up * 11.5) / v, 35 / (v * camera.aspect)));
    camera.lookAt(look);
    camera.updateProjectionMatrix();
  }
  function build(t) {
    for (const p of parts) p.update ? p.update(t) : p.apply(easeOut(clamp((t - p.from) / p.dur)) * (1 - clamp((t - p.until) / 0.18)));
    lastBuilt = t;
  }
  const v3 = new Vector3();
  const project = (x, z, y) => {
    v3.set(x, z, y); root.localToWorld(v3).project(camera);
    return [((v3.x + 1) / 2) * canvas.clientWidth, ((1 - v3.y) / 2) * canvas.clientHeight];
  };
  function frame(now) {
    raf = 0;
    if (dead || !visible) return;
    const dt = Math.min((now - last) / 1000, 0.25); last = now;
    const gap = target - progress;
    progress = Math.abs(gap) < 0.002 ? target : progress + Math.sign(gap) * Math.min(Math.abs(gap), dt * (0.75 + Math.abs(gap) * 0.5));
    yaw += (yawTarget - yaw) * Math.min(1, dt * 7);
    pivot.rotation.y = yaw;
    if (progress !== lastBuilt) { build(progress); aim(); }
    renderer.render(scene, camera);
    onFrame?.({ progress, project });
    if (progress !== target || Math.abs(yawTarget - yaw) > 0.0008) kick();
  }
  function kick() { if (!raf && !dead) { raf = requestAnimationFrame((n) => { if (n - last > 1500) last = n - 16; frame(n); }); } }

  let drag = null;
  const down = (e) => { drag = { x: e.clientX, yaw: yawTarget }; };
  const move = (e) => { if (!drag) return; yawTarget = drag.yaw + (e.clientX - drag.x) * 0.008; kick(); };
  const up = () => { drag = null; };
  if (interactive) {
    canvas.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }); io.observe(canvas);
  build(progress); resize();

  return {
    setStage(s, instant) { target = s; if (instant) progress = s; kick(); },
    face(a) { yawTarget = a; kick(); },
    dispose() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      canvas.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      scene.traverse((o) => { o.geometry?.dispose(); o.dispose?.(); });
      Object.values(M).forEach((m) => m.dispose()); renderer.dispose();
    },
  };
}
