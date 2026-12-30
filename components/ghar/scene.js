/* Hamara ghar: asli ghar ke 3D model se bana hua, 10 step mein.
   t = 0 khaali plot ... t = 10 tayyar ghar. Sab kuch GPU par chalta hai, is liye phone par bhi halka hai.
   public/house/hamara-ghar.bin mein bahar ka asli hissa hai (gate, jali, tanki, solar). Andar ka naqsha is mein nahi hai. */
import {
  ACESFilmicToneMapping, BoxGeometry, BufferAttribute, BufferGeometry, Color, DirectionalLight, DoubleSide, Group, HemisphereLight,
  InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshDepthMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PointLight,
  RGBADepthPacking, Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from "three";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;
const rand = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const uT = { value: 0 }, uRise = { value: 0 };

/* har material mein wohi ek animation */
const HEAD = { inst: "attribute vec3 iP, iS, iC; attribute vec4 iT;", merged: "attribute vec4 aq;" };
const BODY = {
  // iT = shuru, kitni dair, khatam, tareeqa (0 upar se girna, 1 neeche se uthna)
  inst: `float k = clamp((uT - iT.x) / iT.y, 0., 1.); k = 1. - pow(1. - k, 3.); float gone = 1. - clamp((uT - iT.z) / .1, 0., 1.);
    float full = iT.w > .5 ? 1. : .4 + .6 * k; float tall = iT.w > .5 ? k : full;
    vec3 transformed = position * iS * vec3(full, tall, full) * gone + iP;
    transformed.y += iT.w > .5 ? iS.y * (k - 1.) * .5 : (1. - k) * 3.2;
    if (k <= 0. || gone <= 0.) transformed = vec3(0., -900., 0.);`,
  merged: `float k = clamp((uT - aq.w * 65.535) / .16, 0., 1.); k = 1. - pow(1. - k, 3.);
    vec3 transformed = aq.xyz * vec3(18., 14., 18.) + vec3(-9., -.126, -3.);
    vTall = transformed.y; transformed.y += (1. - k) * 2.4; if (k <= 0.) transformed = vec3(0., -900., 0.);`,
};
function animate(m, kind, shell) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = uT; s.uniforms.uRise = uRise;
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nuniform float uT; varying float vTall; ${HEAD[kind]}`)
      .replace("#include <begin_vertex>", `vTall = 0.; ${BODY[kind]}`)
      .replace("#include <color_vertex>", kind === "inst" ? "#include <color_vertex>\nvColor.rgb = iC;" : "#include <color_vertex>\nvColor.rgb = pow(vColor.rgb, vec3(2.2));");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uRise; varying float vTall;")
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\n${shell ? "if (vTall > uRise) discard;" : ""}`);
  };
  m.customProgramCacheKey = () => kind + (shell ? "s" : "");
  return m;
}

/* ---------- naap (meter mein; sarak = 0) ---------- */
const F0 = 0.762, S1 = 4.115, F1 = 4.267, S2 = 7.62, TOP = 7.772;
const FRONT = 11.86, MID = 7.42, BACK = -1.66, SIDE = 7.2, BAY = 3.66, ROOM = 3;

function buildParts() {
  const list = [], c = (h) => new Color(h);
  const BLOCK = ["#a9aaa6", "#9fa09c", "#b3b3ae", "#a4a5a2"].map(c), CON = c("#b9b7b0"), DARK = c("#97958f"), SOIL = c("#7c5e44"), STEEL = c("#8a5236"), PLY = c("#d2a56a"), PROP = c("#e8ac23"), CHALK = c("#ffffff"), BAG = c("#d8d2c2");
  const B = (x0, x1, y0, y1, z0, z1, color, from, dur = 0.12, to = 99, mode = 0) => list.push({ p: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], s: [x1 - x0, y1 - y0, z1 - z0], c: color, t: [from, dur, to, mode] });

  // deewarein: [taraf, jagah, shuru, khatam, khirkiyan aur darwaze [shuru, khatam, neeche, upar]]
  const gate = (a, b) => [a, b, 0.7, 3.2];
  const front = [[-6.4, -4.57, 1.06, 3.5], [4.57, 6.4, 1.06, 3.5]], north = [[1.22, 2.9, 1.75, 3.5], [8.76, 10.44, 1.75, 3.5]];
  const WALLS = [
    ["x", BACK, -SIDE, SIDE, []], ["z", -SIDE, BACK, FRONT, north], ["z", SIDE, BACK, FRONT, []],
    ["x", FRONT, -SIDE, -BAY, front], ["x", FRONT, BAY, SIDE, front],
    ["x", MID, -BAY, BAY, [gate(-3.1, -1.9), gate(1.9, 3.1)]],
    ["z", -BAY + 0.09, MID, FRONT, []], ["z", BAY - 0.09, MID, FRONT, []],
    ["z", 0, BACK, MID, []], ["x", ROOM, -SIDE, SIDE, [gate(-6, -5), gate(-2.4, -1.4), gate(1.4, 2.4), gate(5, 6)]],
    ["z", -BAY, BACK, ROOM, []], ["z", BAY, BACK, ROOM, []],
  ];

  /* 1. khudai aur bunyaad */
  WALLS.forEach(([d, at, a, b], i) => {
    const w = (h, y0, y1, col, from, dur, to, mode) => d === "x" ? B(a - h, b + h, y0, y1, at - h, at + h, col, from, dur, to, mode) : B(at - h, at + h, y0, y1, a - h, b + h, col, from, dur, to, mode);
    w(0.04, 0, 0.025, CHALK, -1, 0.5, 0.35, 1);
    w(0.42, 0, 0.05, SOIL, 0.08 + i * 0.018, 0.14, 1.5, 1);
    w(0.27, 0, 0.3, CON, 0.4 + i * 0.03, 0.18, 1.5, 1);
  });
  const COLS = [];
  for (const x of [-SIDE, -BAY, 0, BAY, SIDE]) for (const z of [BACK, ROOM, MID]) COLS.push([x, z]);
  for (const x of [-SIDE, -BAY + 0.09, BAY - 0.09, SIDE]) COLS.push([x, FRONT]);
  COLS.forEach(([x, z], i) => B(x - 0.55, x + 0.55, 0, 0.38, z - 0.55, z + 0.55, DARK, 0.25 + i * 0.018, 0.14, 1.55));

  /* 2. plinth aur pillar */
  WALLS.forEach(([d, at, a, b], i) => d === "x" ? B(a, b, 0, F0, at - 0.1, at + 0.1, CON, 1.02 + i * 0.02, 0.16, 99, 1) : B(at - 0.1, at + 0.1, 0, F0, a, b, CON, 1.02 + i * 0.02, 0.16, 99, 1));
  B(-SIDE, SIDE, 0, F0 - 0.04, BACK, MID, SOIL, 1.22, 0.2, 99, 1);
  B(-SIDE, -BAY, 0, F0 - 0.04, MID, FRONT, SOIL, 1.26, 0.2, 99, 1); B(BAY, SIDE, 0, F0 - 0.04, MID, FRONT, SOIL, 1.26, 0.2, 99, 1);
  B(-BAY, BAY, 0, 0.44, MID, FRONT, SOIL, 1.3, 0.2, 99, 1);
  const pillars = (y0, y1, from, bars) => COLS.forEach(([x, z], i) => {
    for (const a of [-0.05, 0.05]) for (const b of [-0.05, 0.05]) B(x + a - 0.012, x + a + 0.012, y0, y1 + bars, z + b - 0.012, z + b + 0.012, STEEL, from + i * 0.012, 0.12, from > 4 ? 5.95 : 4.9, 1);
    B(x - 0.085, x + 0.085, y0, y1, z - 0.085, z + 0.085, CON, from + 0.2 + i * 0.016, 0.2, 99, 1);
  });
  pillars(F0, S1, 1.42, 0.9);

  /* deewarein block se */
  const blocks = (base, top, from, shift, span = 0.72) => WALLS.forEach(([d, at, a, b, holes], wi) => {
    const H = 0.24, L = 0.5, rows = Math.round((top - base) / H), h = (top - base) / rows;
    for (let r = 0; r < rows; r++) for (let u = a - (r % 2 ? L / 2 : 0); u < b - 0.02; u += L) {
      const u0 = Math.max(u, a), u1 = Math.min(u + L, b), y = base + r * h, mid = (u0 + u1) / 2, ym = y + h / 2 - shift;
      if (u1 - u0 < 0.06 || holes.some(([p, q, lo, hi]) => mid > p && mid < q && ym > lo && ym < hi)) continue;
      const g = 0.012, col = BLOCK[Math.floor(rand(list.length) * 4)], t = from + (r / rows) * span + ((mid - a) / (b - a)) * 0.08 + (wi % 4) * 0.015;
      d === "x" ? B(u0 + g, u1 - g, y + g, y + h - g, at - 0.07, at + 0.07, col, t, 0.1, 6.93) : B(at - 0.07, at + 0.07, y + g, y + h - g, u0 + g, u1 - g, col, t, 0.1, 6.93);
    }
  });
  blocks(F0, S1, 2.03, 0);

  /* lenter: takhtay, sahare, sariya, phir concrete */
  const slab = (y, floor, s, balcony) => {
    const zones = [[-SIDE - 0.08, SIDE + 0.08, BACK - 0.08, MID], [-SIDE - 0.08, -BAY, MID, FRONT + 0.08], [BAY, SIDE + 0.08, MID, FRONT + 0.08], ...(balcony ? [[-BAY, BAY, MID, 10.1]] : [])];
    zones.forEach(([x0, x1, z0, z1], zi) => {
      for (let x = x0 + 0.6; x < x1; x += 1.35) for (let z = z0 + 0.6; z < z1; z += 1.35) B(x - 0.03, x + 0.03, floor, y - 0.08, z - 0.03, z + 0.03, PROP, s + 0.02 + rand(x * 7 + z) * 0.12, 0.1, s + 0.99);
      B(x0, x1, y - 0.07, y - 0.01, z0, z1, PLY, s + 0.16 + zi * 0.03, 0.12, s + 0.97);
      for (let x = x0 + 0.12; x < x1; x += 0.36) B(x - 0.012, x + 0.012, y + 0.03, y + 0.055, z0, z1, STEEL, s + 0.3 + ((x + 7.3) / 14.6) * 0.14, 0.08, s + 0.96);
      for (let z = z0 + 0.12; z < z1; z += 0.36) B(x0, x1, y + 0.055, y + 0.08, z - 0.012, z + 0.012, STEEL, s + 0.42 + ((z + 1.7) / 13.6) * 0.1, 0.08, s + 0.96);
      const n = Math.max(2, Math.round((x1 - x0) / 0.9));
      for (let i = 0; i < n; i++) { const a = mix(x0, x1, i / n), b = mix(x0, x1, (i + 1) / n); B(a, b, y, y + 0.152, z0, z1, CON, s + 0.6 + ((a + 7.3) / 14.6) * 0.24, 0.1, 99, 1); }
    });
  };
  slab(S1, F0, 3, true);
  pillars(F1, S2, 4.02, 0.7);
  blocks(F1, S2, 4.2, 3.505, 0.58);
  slab(S2, F1, 5, false);

  /* site ka saman */
  for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) for (let z = 0; z < 2; z++) B(-9.3 + z * 0.42, -8.92 + z * 0.42, 0.02 + y * 0.22, 0.22 + y * 0.22, 4 + x * 0.44, 4.4 + x * 0.44, BLOCK[(x + y + z) % 4], 0.6 + y * 0.03 + x * 0.01, 0.1, 4.3 + (4 - y) * 0.12);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) B(-9.35, -8.7, 0.02 + y * 0.15, 0.16 + y * 0.15, 8 + x * 0.47, 8.44 + x * 0.47, BAG, 0.7 + y * 0.03 + x * 0.012, 0.1, 5.2 + (3 - y) * 0.15);
  return list;
}

/* camera: [ghumao, upar se kitna, faasla, kis oonchai ko dekhe] har step ke liye */
const VIEWS = [
  [-0.62, 0.72, 34, 0.3], [-0.5, 0.74, 32, 0.4], [-0.42, 0.6, 32, 1.4], [-0.5, 0.52, 32, 2], [-0.62, 0.56, 33, 2.8], [-0.7, 0.46, 34, 4],
  [-0.56, 0.56, 36, 4.6], [-0.5, 0.34, 37, 5], [-0.36, 0.24, 36, 4.8], [0.5, 0.62, 40, 6], [-0.46, 0.25, 38, 5.2],
];

export async function createGhar(canvas, { t = 0, onFrame, phone = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  const buf = await fetch("/house/hamara-ghar.bin").then((r) => { if (!r.ok) throw Error(r.status); return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); })
    .catch((e) => { renderer.dispose(); throw e; });

  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, 2, 160), world = new Group();
  scene.add(world);
  const hemi = new HemisphereLight(0xdfe9ff, 0x6b5848, 1.5), sun = new DirectionalLight(0xffe4bf, 3.6), rim = new DirectionalLight(0x86a8ff, 0.7);
  sun.position.set(-20, 27, 25); rim.position.set(22, 10, -18);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(phone ? 1024 : 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 5, far: 80 });
  scene.add(hemi, sun, rim); sun.target.position.set(0, 3, 5); scene.add(sun.target);

  const lamp = new PointLight(0xffc27a, 0, 16, 1.4); lamp.position.set(0, 3.4, 9.6); scene.add(lamp);
  const mats = [];
  const put = (geo, m, kind, shell, shadow = true) => {
    animate(m, kind, shell); mats.push(m);
    const mesh = new Mesh(geo, m); mesh.frustumCulled = false; mesh.castShadow = shadow; mesh.receiveShadow = true;
    if (shadow) { mesh.customDepthMaterial = animate(new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), kind, shell); mats.push(mesh.customDepthMaterial); }
    world.add(mesh); return mesh;
  };

  // zameen aur sarak
  const cube = new BoxGeometry(), plain = (c, x0, x1, y0, y1, z0, z1) => { const m = new Mesh(cube, new MeshStandardMaterial({ color: c, roughness: 0.95 })); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); m.receiveShadow = true; m.castShadow = y1 > 0.1; world.add(m); mats.push(m.material); };
  plain("#243a5e", -10.4, 10.4, -0.9, -0.22, -4.4, 19.6);
  plain("#b39a78", -10, 10, -0.3, -0.004, -4, 13.4);
  plain("#4c5566", -10.4, 10.4, -0.3, -0.05, 13.4, 19.6);
  for (let i = 0; i < 6; i++) plain("#f3f1ea", -9.4 + i * 3.4, -7.7 + i * 3.4, -0.06, -0.035, 16.4, 16.6);

  // block, sariya, concrete: sab ek hi draw call mein
  const list = buildParts(), geo = new InstancedBufferGeometry();
  geo.index = cube.index; geo.setAttribute("position", cube.attributes.position); geo.setAttribute("normal", cube.attributes.normal);
  const col = (k, n) => new InstancedBufferAttribute(new Float32Array(list.flatMap((p) => p[k].isColor ? p[k].toArray() : p[k])), n);
  geo.setAttribute("iP", col("p", 3)); geo.setAttribute("iS", col("s", 3)); geo.setAttribute("iC", col("c", 3)); geo.setAttribute("iT", col("t", 4));
  geo.setAttribute("color", new BufferAttribute(new Float32Array(72).fill(1), 3)); geo.instanceCount = list.length;
  put(geo, new MeshStandardMaterial({ roughness: 0.92, vertexColors: true }), "inst");

  // asli ghar ka bahar
  const size = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, size))), base = 4 + size;
  const LOOK = {
    shell: { roughness: 0.9 }, solid: { roughness: 0.62 }, flat: { roughness: 0.35 }, metal: { roughness: 0.42, metalness: 0.55 },
    panel: { roughness: 0.18, metalness: 0.4 }, glass: { color: "#9aa0a8", roughness: 0.12, metalness: 0.35, emissive: "#ffb45c", emissiveIntensity: 0 },
    clear: { roughness: 0.2, transparent: true, opacity: 0.4 }, glow: { roughness: 0.6, emissive: "#ffc978", emissiveIntensity: 0.1 },
  };
  const lit = {};
  for (const h of head) {
    const g = new BufferGeometry(), pos = new BufferAttribute(new Uint16Array(buf, base + h.p, 4 * h.n), 4, true);
    g.setAttribute("position", pos); g.setAttribute("aq", pos);
    g.setAttribute("normal", new BufferAttribute(new Int8Array(buf, base + h.m, 4 * h.n), 4, true));
    g.setAttribute("color", new BufferAttribute(new Uint8Array(buf, base + h.c, 4 * h.n), 4, true));
    g.setIndex(new BufferAttribute(new Uint32Array(buf, base + h.i, h.t), 1));
    const m = new MeshStandardMaterial({ vertexColors: true, side: h.k === "shell" ? DoubleSide : undefined, ...LOOK[h.k] });
    put(g, m, "merged", h.k === "shell", h.k !== "clear" && h.k !== "glow" && h.k !== "flat"); lit[h.k] = m;
  }

  /* ---------- chalana ---------- */
  let goal = t, now = t, yaw = 0, yawGoal = 0, night = 0, nightGoal = 0, raf = 0, last = 0, seen = true, dead = false, side = 0, drop = 0;
  const target = new Vector3();
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.6 : 2)); renderer.setSize(w, h, false);
    camera.aspect = w / h; side = w >= 900 ? 0.14 : 0; drop = w >= 900 ? 0.02 : -0.13;
    camera.setViewOffset(w, h, -side * w, drop * h, w, h); kick();
  }
  function aim() {
    const i = clamp(Math.floor(now), 0, VIEWS.length - 2), k0 = clamp(now - i), k = k0 * k0 * (3 - 2 * k0), v = VIEWS[i].map((a, j) => mix(a, VIEWS[i + 1][j], k));
    const room = Math.max(1, (camera.aspect >= 900 / 700 ? 2.12 : 1.1) / camera.aspect), d = v[2] * room, a = v[0] + yaw;
    target.set(0, v[3], 5);
    camera.position.set(Math.sin(a) * Math.cos(v[1]) * d, v[3] + Math.sin(v[1]) * d, 5 + Math.cos(a) * Math.cos(v[1]) * d);
    camera.lookAt(target); camera.near = d - 24; camera.far = d + 40; camera.updateProjectionMatrix();
  }
  const dayC = [new Color(0xdfe9ff), new Color(0xffe4bf)], nightC = [new Color(0x3b5488), new Color(0x9db8f5)];
  function light() {
    hemi.color.lerpColors(dayC[0], nightC[0], night); hemi.intensity = mix(1.5, 0.75, night);
    sun.color.lerpColors(dayC[1], nightC[1], night); sun.intensity = mix(3.6, 0.7, night); renderer.toneMappingExposure = mix(1.12, 1.55, night);
    const done = clamp((now - 7.4) / 0.5) * night;
    lamp.intensity = done * 60;
    if (lit.glass) lit.glass.emissiveIntensity = done * 1.5; if (lit.glow) lit.glow.emissiveIntensity = mix(0.1, 3, night);
  }
  function frame(n) {
    raf = 0; if (dead || !seen) return;
    const dt = Math.min((n - last) / 1000, 0.25); last = n;
    now += (goal - now) * (1 - Math.exp(-dt * 6)); if (Math.abs(goal - now) < 0.0008) now = goal;
    yaw += (yawGoal - yaw) * (1 - Math.exp(-dt * 8)); night += clamp(nightGoal - night, -dt * 1.2, dt * 1.2);
    uT.value = now; uRise.value = clamp((now - 6.02) / 0.86) * 11 - 0.01;
    aim(); light(); renderer.render(scene, camera); onFrame?.(now);
    if (now !== goal || Math.abs(yawGoal - yaw) > 0.0006 || night !== nightGoal) kick();
  }
  function kick() { if (!raf && !dead) raf = requestAnimationFrame((n) => { if (n - last > 1500) last = n - 16; frame(n); }); }
  let drag = null;
  const down = (e) => { drag = [e.clientX, yawGoal]; }, move = (e) => { if (drag) { yawGoal = drag[1] - (e.clientX - drag[0]) * 0.007; kick(); } }, up = () => { drag = null; };
  canvas.addEventListener("pointerdown", down); window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  const ro = new ResizeObserver(resize), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick(); }); ro.observe(canvas); io.observe(canvas); resize();

  return {
    go(v, jump) { goal = v; if (jump) now = v; if (Math.abs(yawGoal) > Math.PI) yawGoal = yaw = yawGoal % (2 * Math.PI); kick(); },
    night(v) { nightGoal = v ? 1 : 0; kick(); },
    dispose() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); canvas.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      scene.traverse((o) => o.geometry?.dispose()); mats.forEach((m) => m.dispose()); renderer.dispose();
    },
  };
}
