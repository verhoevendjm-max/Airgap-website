/**
 * WebGL "anatomy" of the Vault Phone for the Security page: five layers that separate as the
 * section scrolls, each with its own small animation. Loaded on demand (dynamic import) so three.js
 * never weighs on other pages. Illustration only: not app screenshots, not separate chips.
 */
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  InstancedBufferAttribute,
  InstancedMesh,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  Shape,
  ShapeGeometry,
  SpotLight,
  SRGBColorSpace,
  Timer,
  Vector2,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
} from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { hashSeed, lcg, pseudoQrMatrix } from '@/lib/pseudoQr';
import { LAYERS, OUTRO_START } from './layers';

export type Tier = 'high' | 'low';
export type SceneLayout = { shiftX: number; shiftY: number; distance: number };
export type AnatomyScene = {
  setProgress(p: number): void;
  setActive(active: boolean): void;
  dispose(): void;
};

const BG = '#0a0f14';
const BLUE = new Color('#5c7cfa');
const RED = new Color('#ff4d4f');
const GREY = new Color('#aab3bc');
const ICE = new Color(0.86, 0.91, 0.96);
const { lerp, clamp } = MathUtils;

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function roundedRect(w: number, h: number, r: number) {
  const s = new Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Rounded slab centred on z = 0. */
function slab(w: number, h: number, r: number, depth: number, bevel = 0.008) {
  const g = new ExtrudeGeometry(roundedRect(w, h, r), {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 24,
  });
  g.translate(0, 0, -depth / 2);
  return g;
}

/** Planar UVs over the front of a w×h shape. */
function planarUv(g: BufferGeometry, w: number, h: number) {
  const pos = g.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[2 * i] = pos.getX(i) / w + 0.5;
    uv[2 * i + 1] = pos.getY(i) / h + 0.5;
  }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
}

function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, anisotropy: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}

const whiteColors = (n: number) => new InstancedBufferAttribute(new Float32Array(3 * n).fill(1), 3);

type LayerRig = {
  group: Group;
  base: number;
  mats: Array<{ m: MeshStandardMaterial; color: Color; env: number }>;
  line: Mesh<ShapeGeometry, MeshBasicMaterial>;
  focus: number;
};

export function createAnatomyScene(opts: {
  canvas: HTMLCanvasElement;
  fonts: { display: string; body: string };
  reducedMotion: boolean;
  tier: Tier;
  layout: () => SceneLayout;
  onFirstFrame?: () => void;
}): AnatomyScene {
  const { canvas, fonts, reducedMotion: reduced, tier } = opts;
  const high = tier === 'high';

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(BG, 1);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const pixelRatio = () => Math.min(window.devicePixelRatio || 1, high ? 1.75 : 1.25);
  renderer.setPixelRatio(pixelRatio());
  const aniso = renderer.capabilities.getMaxAnisotropy();

  const scene = new Scene();
  scene.background = new Color(BG);
  const pmrem = new PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environment = envMap;
  scene.environmentIntensity = 0.55;

  const camera = new PerspectiveCamera(32, 1, 0.1, 80);
  camera.position.set(0, 0.4, 11);
  const look = new Vector3();

  scene.add(new HemisphereLight('#bcd3ea', '#01060c', 0.35));
  const key = new SpotLight('#eef4fb', 90, 30, 0.5, 0.7, 1.4);
  key.position.set(-5, 7, 6);
  scene.add(key, key.target);
  const rim = new SpotLight('#8b96a3', 120, 30, 0.6, 0.7, 1.4);
  rim.position.set(5, 3, -5);
  scene.add(rim, rim.target);
  const focusLight = new PointLight('#5c7cfa', 0, 2.2, 2);
  scene.add(focusLight);

  const glowTex = canvasTexture(
    256,
    256,
    (g) => {
      const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, 'rgba(170,179,188,0.12)');
      grad.addColorStop(1, 'rgba(170,179,188,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);
    },
    1,
  );
  const glow = new Mesh(
    new PlaneGeometry(9, 9),
    new MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false }),
  );
  glow.position.set(0, 0, -4);
  scene.add(glow);

  // tilt > turn > spin > bob: separate rotations so they compose predictably.
  const tilt = new Group();
  const turn = new Group();
  const spin = new Group();
  const bob = new Group();
  tilt.add(turn);
  turn.add(spin);
  spin.add(bob);
  scene.add(tilt);

  const rigs: LayerRig[] = [];
  const owned: Array<{ dispose(): void }> = [];
  const own = <T extends { dispose(): void }>(x: T) => (owned.push(x), x);

  const addLayer = (base: number, w: number, h: number, r: number, lineZ: number): LayerRig => {
    const group = new Group();
    group.position.z = base;
    const outline = roundedRect(w + 0.05, h + 0.05, r + 0.025);
    outline.holes.push(roundedRect(w + 0.005, h + 0.005, r + 0.002));
    const line = new Mesh(
      own(new ShapeGeometry(outline, 32)),
      own(
        new MeshBasicMaterial({
          color: GREY.clone(),
          transparent: true,
          opacity: 0.5,
          toneMapped: false,
          depthWrite: false,
          side: DoubleSide,
        }),
      ),
    );
    line.position.z = lineZ;
    group.add(line);
    bob.add(group);
    const rig = { group, base, mats: [], line, focus: 0 };
    rigs.push(rig);
    return rig;
  };
  /** Register a material that dims when another layer is in focus. */
  const dimmable = <M extends MeshStandardMaterial>(rig: LayerRig, m: M) => {
    rig.mats.push({ m, color: m.color.clone(), env: m.envMapIntensity });
    own(m);
    return m;
  };

  // 01 App Lock: the screen, showing a PIN pad.
  {
    const rig = addLayer(0.1, 1.47, 3.05, 0.205, 0.012);
    rig.group.add(
      new Mesh(
        own(slab(1.47, 3.05, 0.205, 0.016, 0.004)),
        dimmable(
          rig,
          new MeshPhysicalMaterial({
            color: '#05080c',
            roughness: 0.04,
            clearcoat: 1,
            clearcoatRoughness: 0.02,
            metalness: 0.1,
          }),
        ),
      ),
    );
    const screenGeo = own(new ShapeGeometry(roundedRect(1.39, 2.97, 0.17), 24));
    planarUv(screenGeo, 1.39, 2.97);
    const lockTex = own(
      canvasTexture(
        640,
        Math.round((640 * 2.97) / 1.39),
        (g) => {
          const w = g.canvas.width;
          const h = g.canvas.height;
          const grad = g.createLinearGradient(0, 0, w, h);
          grad.addColorStop(0, '#121a22');
          grad.addColorStop(1, '#0a0f14');
          g.fillStyle = grad;
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#000';
          g.beginPath();
          g.roundRect(w / 2 - 80, 30, 160, 44, 22);
          g.fill();
          g.fillStyle = 'rgba(214,228,240,0.7)';
          g.font = `600 26px ${fonts.body}`;
          g.textAlign = 'center';
          g.fillText('AIR/GAP', w / 2, 180);
          g.fillStyle = '#ffffff';
          g.font = `700 46px ${fonts.display}`;
          g.fillText('Enter PIN', w / 2, 250);
          for (let i = 0; i < 6; i++) {
            g.beginPath();
            g.arc(w / 2 - 125 + 50 * i, 320, 11, 0, 2 * Math.PI);
            if (i < 4) {
              g.fillStyle = '#ffffff';
              g.fill();
            } else {
              g.strokeStyle = 'rgba(255,255,255,0.6)';
              g.lineWidth = 3;
              g.stroke();
            }
          }
          ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', ''].forEach((d, i) => {
            const x = w / 2 + ((i % 3) - 1) * 150;
            const y = 470 + 140 * Math.floor(i / 3);
            if (!d) return;
            g.fillStyle = 'rgba(255,255,255,0.08)';
            g.beginPath();
            g.arc(x, y, 56, 0, 2 * Math.PI);
            g.fill();
            g.fillStyle = '#ffffff';
            g.font = `600 44px ${fonts.display}`;
            g.fillText(d, x, y + 15);
          });
          // fingerprint arcs
          g.strokeStyle = 'rgba(99,156,197,0.9)';
          g.lineWidth = 4;
          for (let i = 0; i < 4; i++) {
            g.beginPath();
            g.arc(w / 2 + 150, 890, 12 + 9 * i, 0.9 * Math.PI, 2.1 * Math.PI);
            g.stroke();
          }
        },
        aniso,
      ),
    );
    const screen = new Mesh(screenGeo, own(new MeshBasicMaterial({ map: lockTex, toneMapped: false })));
    screen.position.z = 0.0125;
    rig.group.add(screen);
  }

  // 02 Protected storage: a glass vault with a 4×4 grid of cells.
  const vaultCells: InstancedMesh<BoxGeometry, MeshStandardMaterial>[] = [];
  const opensWithPhone: Object3D[] = [];
  {
    const rig = addLayer(0.045, 1.38, 2.92, 0.16, 0.012);
    const g = own(slab(1.38, 2.92, 0.16, 0.018, 0.004));
    planarUv(g, 1.38, 2.92);
    rig.group.add(
      new Mesh(
        g,
        dimmable(
          rig,
          new MeshPhysicalMaterial({
            color: '#cfe0ef',
            roughness: 0.18,
            metalness: 0.05,
            clearcoat: 1,
            clearcoatRoughness: 0.05,
            transparent: true,
            opacity: 0.42,
          }),
        ),
      ),
    );
    const vault = new Mesh(
      own(new BoxGeometry(0.66, 0.66, 0.16)),
      dimmable(
        rig,
        new MeshPhysicalMaterial({
          color: '#cfe0ef',
          roughness: 0.05,
          metalness: 0,
          transmission: high ? 0.9 : 0,
          transparent: true,
          opacity: high ? 1 : 0.28,
          thickness: 0.2,
          clearcoat: 1,
        }),
      ),
    );
    vault.position.z = 0.095;
    rig.group.add(vault);
    opensWithPhone.push(vault);
    const cells = new InstancedMesh(
      own(new BoxGeometry(0.1, 0.1, 0.1)),
      dimmable(
        rig,
        new MeshStandardMaterial({ color: '#dbe8f5', emissive: '#8b96a3', emissiveIntensity: 0.35, roughness: 0.25 }),
      ),
      16,
    );
    const d = new Object3D();
    for (let i = 0; i < 16; i++) {
      d.position.set(((i % 4) - 1.5) * 0.13, (Math.floor(i / 4) - 1.5) * 0.13, 0.08);
      d.rotation.set(0, 0, 0);
      d.updateMatrix();
      cells.setMatrixAt(i, d.matrix);
    }
    const holder = new Group();
    holder.add(cells);
    rig.group.add(holder);
    opensWithPhone.push(holder);
    vaultCells.push(cells);
  }

  // 03 Encryption: scattered glyph cubes assemble into a QR-like block; a ring of particles orbits.
  const cipher = {
    mesh: null as InstancedMesh | null,
    from: [] as Vector3[],
    to: [] as Vector3[],
    seeds: [] as number[],
  };
  const orbit = { mesh: null as InstancedMesh | null, n: high ? 64 : 36 };
  {
    const rig = addLayer(0, 1.38, 2.92, 0.16, 0.01);
    const g = own(slab(1.38, 2.92, 0.16, 0.014, 0.004));
    planarUv(g, 1.38, 2.92);
    const gridTex = own(
      canvasTexture(
        512,
        1024,
        (c) => {
          c.fillStyle = '#0a0f14';
          c.fillRect(0, 0, 512, 1024);
          c.strokeStyle = 'rgba(99,156,197,0.16)';
          c.lineWidth = 1;
          for (let x = 0; x <= 512; x += 32) {
            c.beginPath();
            c.moveTo(x, 0);
            c.lineTo(x, 1024);
            c.stroke();
          }
          for (let y = 0; y <= 1024; y += 32) {
            c.beginPath();
            c.moveTo(0, y);
            c.lineTo(512, y);
            c.stroke();
          }
        },
        aniso,
      ),
    );
    rig.group.add(
      new Mesh(
        g,
        dimmable(
          rig,
          new MeshPhysicalMaterial({ map: gridTex, color: '#ffffff', roughness: 0.12, metalness: 0.2, clearcoat: 1 }),
        ),
      ),
    );
    const to: Vector3[] = [];
    pseudoQrMatrix(hashSeed('cipher'), 13).forEach((row, r) =>
      row.forEach((on, c) => on && to.push(new Vector3((c - 6) * 0.085, (6 - r) * 0.085, 0.05))),
    );
    const rnd = lcg(5);
    const from = to.map(
      (_, i) => new Vector3(-0.5 + (Math.floor(i / 7) % 12) * 0.075 + 0.01 * rnd(), 1 - (i % 7) * 0.11, 0.02),
    );
    const glyphs = new InstancedMesh(
      own(new BoxGeometry(0.07, 0.07, 0.07)),
      dimmable(
        rig,
        new MeshStandardMaterial({ color: '#f4f7fa', emissive: '#ffffff', emissiveIntensity: 0.08, roughness: 0.3 }),
      ),
      to.length,
    );
    glyphs.instanceColor = whiteColors(to.length);
    rig.group.add(glyphs);
    cipher.mesh = glyphs;
    cipher.from = from;
    cipher.to = to;
    cipher.seeds = to.map(() => rnd());
    orbit.mesh = new InstancedMesh(
      own(new BoxGeometry(0.035, 0.035, 0.035)),
      dimmable(
        rig,
        new MeshStandardMaterial({ color: '#ffffff', emissive: '#5c7cfa', emissiveIntensity: 0.45, roughness: 0.3 }),
      ),
      orbit.n,
    );
    rig.group.add(orbit.mesh);
  }

  // 04 Network isolation: an antenna ring with one segment that is cut out and glows red.
  const antenna = {
    mesh: null as InstancedMesh | null,
    pts: [] as Array<{ p: Vector3; a: number; cut: boolean }>,
    capMat: null as MeshStandardMaterial | null,
  };
  {
    const rig = addLayer(-0.045, 1.38, 2.92, 0.16, 0.01);
    rig.group.add(
      new Mesh(
        own(slab(1.38, 2.92, 0.16, 0.014, 0.004)),
        dimmable(
          rig,
          new MeshPhysicalMaterial({
            color: '#9cc3e6',
            roughness: 0.12,
            metalness: 0.05,
            clearcoat: 1,
            transparent: true,
            opacity: 0.32,
          }),
        ),
      ),
    );
    const pts = roundedRect(1.26, 3.08 - 0.3, 0.12).getSpacedPoints(150);
    const ring = new InstancedMesh(
      own(new BoxGeometry(0.03, 0.03, 0.02)),
      dimmable(rig, new MeshStandardMaterial({ color: '#c0c9d2', roughness: 0.3, metalness: 1 })),
      pts.length,
    );
    ring.instanceColor = whiteColors(pts.length);
    pts.forEach((p, i) => {
      const next = pts[(i + 1) % pts.length];
      antenna.pts.push({
        p: new Vector3(p.x, p.y, 0.02),
        a: Math.atan2(next.y - p.y, next.x - p.x),
        cut: p.x > 0.61 && p.y > -0.25 && p.y < 0.45,
      });
    });
    rig.group.add(ring);
    antenna.mesh = ring;
    const capGeo = own(new BoxGeometry(0.05, 0.012, 0.03));
    const capMat = dimmable(
      rig,
      new MeshStandardMaterial({ color: '#ff4d4f', emissive: '#ff4d4f', emissiveIntensity: 0, roughness: 0.3 }),
    );
    antenna.capMat = capMat;
    for (const y of [-0.28, 0.48]) {
      const cap = new Mesh(capGeo, capMat);
      cap.position.set(0.63, y, 0.02);
      rig.group.add(cap);
    }
  }

  // 05 Panic wipe: the back of the phone, tiled; the tiles blow away and burn out.
  const wipe = {
    mesh: null as InstancedMesh | null,
    home: [] as Vector3[],
    dir: [] as Vector3[],
    seed: [] as number[],
  };
  {
    const rig = addLayer(-0.1, 1.5, 3.08, 0.22, 0.11);
    const metal = dimmable(
      rig,
      new MeshPhysicalMaterial({
        color: '#2b3542',
        roughness: 0.28,
        metalness: 1,
        clearcoat: 0.5,
        clearcoatRoughness: 0.15,
      }),
    );
    rig.group.add(new Mesh(own(slab(1.5, 3.08, 0.22, 0.03, 0.012)), metal));
    const frameShape = roundedRect(1.5, 3.08, 0.22);
    frameShape.holes.push(roundedRect(1.44, 3.02, 0.19));
    const frame = new Mesh(
      own(
        new ExtrudeGeometry(frameShape, {
          depth: 0.24,
          bevelEnabled: true,
          bevelThickness: 0.01,
          bevelSize: 0.008,
          bevelSegments: 3,
          curveSegments: 28,
        }),
      ),
      metal,
    );
    frame.position.z = -0.01;
    rig.group.add(frame);
    const bump = new Mesh(
      own(
        new ExtrudeGeometry(roundedRect(0.62, 0.62, 0.14), {
          depth: 0.03,
          bevelEnabled: true,
          bevelThickness: 0.01,
          bevelSize: 0.01,
          bevelSegments: 3,
        }),
      ),
      metal,
    );
    bump.position.set(-0.36, 1.08, -0.05);
    rig.group.add(bump);
    const tiles = new InstancedMesh(
      own(new BoxGeometry(0.075, 0.075, 0.018)),
      dimmable(
        rig,
        new MeshStandardMaterial({
          color: '#8fa3b8',
          emissive: '#8b96a3',
          emissiveIntensity: 0.03,
          roughness: 0.5,
          metalness: 0.2,
        }),
      ),
      312,
    );
    tiles.instanceColor = whiteColors(312);
    const rnd = lcg(31);
    for (let r = 0; r < 26; r++)
      for (let c = 0; c < 12; c++) {
        const home = new Vector3((c - 5.5) * 0.1, (12.5 - r) * 0.1, 0.03);
        wipe.home.push(home);
        wipe.dir.push(
          new Vector3(1.6 * home.x + (rnd() - 0.5) * 0.8, 0.4 * home.y + (rnd() - 0.5) * 0.8, 0.8 + 1.6 * rnd()),
        );
        wipe.seed.push(rnd());
      }
    rig.group.add(tiles);
    wipe.mesh = tiles;
  }

  let composer: EffectComposer | null = null;
  let bloom: UnrealBloomPass | null = null;
  if (high) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new Vector2(512, 512), 0.3, 0.45, 0.92);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(w, h, false);
    if (composer) {
      composer.setPixelRatio(pixelRatio());
      composer.setSize(w, h);
    }
    bloom?.resolution.set(w / 2, h / 2);
    camera.aspect = w / h;
    const l = opts.layout();
    camera.setViewOffset(w, h, -w * l.shiftX, -h * l.shiftY, w, h);
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  let target = 0;
  let eased = 0;
  const dummy = new Object3D();
  const tint = new Color();
  const world = new Vector3();
  const camGoal = new Vector3();
  const lookGoal = new Vector3();
  const timer = new Timer();
  timer.connect(document);
  let raf = 0;
  let running = true;
  let first = true;

  const update = (dt: number, time: number) => {
    eased += (target - eased) * (reduced ? 1 : 1 - Math.exp(-7 * dt));
    const p = eased;
    const opening = smoothstep(0.04, 0.17, p);
    const closing = smoothstep(OUTRO_START, 0.97, p);
    tilt.rotation.x = lerp(lerp(-0.18, -0.98, opening), -0.08, closing);
    turn.rotation.y = lerp(lerp(-0.42, 0, opening), 0.52, closing);
    spin.rotation.z = lerp(lerp(0.12, 0.7, opening), -0.06, closing);
    const open = opening * (1 - closing);
    bob.position.y = reduced ? 0 : 0.04 * Math.sin(0.8 * time);

    let current = -1;
    LAYERS.forEach((l, i) => {
      const f = smoothstep(l.range[0], l.range[0] + 0.035, p) * (1 - smoothstep(l.range[1] - 0.035, l.range[1], p));
      rigs[i].focus = f;
      if (f > 0.5) current = i;
    });
    const maxFocus = Math.max(...rigs.map((r) => r.focus));
    const inner = smoothstep(0.05, 0.35, open);
    for (const o of opensWithPhone) {
      o.visible = inner > 0.02;
      o.scale.setScalar(Math.max(1e-4, inner));
    }
    if (cipher.mesh) cipher.mesh.visible = inner > 0.01;

    rigs.forEach((rig, i) => {
      rig.group.position.z = rig.base + (2 - i) * 0.8 * open + 0.22 * rig.focus * Math.sign(2 - i || 1);
      const dim = 1 - maxFocus * (1 - rig.focus) * 0.62;
      for (const { m, color, env } of rig.mats) {
        m.color.copy(color).multiplyScalar(dim);
        m.envMapIntensity = env * dim;
      }
      const lm = rig.line.material;
      lm.color.copy(GREY).lerp(BLUE, rig.focus);
      lm.opacity = (0.15 + 0.85 * Math.max(rig.focus, 0.4 * open)) * (open > 0.02 || rig.focus > 0 ? 1 : 0);
    });

    // 02: the vault cells light up blue.
    const fs = rigs[1].focus;
    vaultCells[0].material.emissive.copy(GREY).lerp(BLUE, 0.6 * fs);
    vaultCells[0].material.emissiveIntensity = 0.35 + fs * (0.5 + 0.2 * Math.sin(3 * time));

    // 03: glyphs fly into the QR block.
    const enc = LAYERS[2];
    const assemble =
      smoothstep(enc.range[0] + 0.01, enc.range[0] + 0.1, p) *
      (p > OUTRO_START ? 1 - smoothstep(OUTRO_START, 0.93, p) : 1);
    if (cipher.mesh) {
      for (let i = 0; i < cipher.to.length; i++) {
        const s = cipher.seeds[i];
        const t = smoothstep(0.4 * s, 0.4 * s + 0.6, assemble);
        dummy.position.lerpVectors(cipher.from[i], cipher.to[i], t);
        dummy.position.z += 0.35 * Math.sin(Math.PI * t);
        dummy.rotation.set(2 * Math.sin(Math.PI * t), 1.5 * Math.sin(Math.PI * t), 0);
        dummy.scale.setScalar(t < 0.02 && open < 0.05 ? 0.6 : 1);
        dummy.updateMatrix();
        cipher.mesh.setMatrixAt(i, dummy.matrix);
        tint.setRGB(1, 1, 1).lerp(s > 0.72 ? BLUE : ICE, t * rigs[2].focus);
        cipher.mesh.setColorAt(i, tint);
      }
      cipher.mesh.instanceMatrix.needsUpdate = true;
      if (cipher.mesh.instanceColor) cipher.mesh.instanceColor.needsUpdate = true;
    }
    if (orbit.mesh) {
      const f = rigs[2].focus;
      for (let i = 0; i < orbit.n; i++) {
        const a = (i / orbit.n) * Math.PI * 2 + (reduced ? 0 : 0.35 * time);
        dummy.position.set(0.62 * 1.5 * Math.cos(a), 1.54 * Math.sin(a), 0.06 + 0.06 * Math.sin(3 * a + time));
        dummy.rotation.set(a, 0.5 * a, 0);
        dummy.scale.setScalar(Math.max(1e-4, f) * (0.7 + 0.3 * Math.sin(i)));
        dummy.updateMatrix();
        orbit.mesh.setMatrixAt(i, dummy.matrix);
      }
      orbit.mesh.instanceMatrix.needsUpdate = true;
    }

    // 04: the antenna segment slides out and turns red.
    if (antenna.mesh) {
      const f = rigs[3].focus;
      antenna.pts.forEach((pt, i) => {
        dummy.position.copy(pt.p);
        if (pt.cut) dummy.position.x += 0.38 * f;
        dummy.rotation.set(0, 0, pt.a);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        antenna.mesh!.setMatrixAt(i, dummy.matrix);
        tint.setRGB(1, 1, 1);
        if (pt.cut) tint.lerp(RED, f);
        antenna.mesh!.setColorAt(i, tint);
      });
      antenna.mesh.instanceMatrix.needsUpdate = true;
      if (antenna.mesh.instanceColor) antenna.mesh.instanceColor.needsUpdate = true;
      if (antenna.capMat) antenna.capMat.emissiveIntensity = 1.4 * f;
    }

    // 05: tiles blow away from top to bottom.
    if (wipe.mesh) {
      const l = LAYERS[4];
      const t =
        smoothstep(l.range[0] + 0.02, l.range[1] - 0.01, p) * (1 - smoothstep(l.range[1], l.range[1] + 0.06, p));
      wipe.home.forEach((home, i) => {
        const s = wipe.seed[i];
        const start = (1 - (home.y + 1.54) / 3.08) * 0.55 + 0.08 * s;
        const a = smoothstep(start, start + 0.35, t);
        dummy.position.copy(home).addScaledVector(wipe.dir[i], a);
        dummy.rotation.set(4 * a * s, 3 * a, 0);
        dummy.scale.setScalar(Math.max(1e-4, 1 - a));
        dummy.updateMatrix();
        wipe.mesh!.setMatrixAt(i, dummy.matrix);
        tint.setRGB(1, 1, 1).lerp(RED, Math.min(1, 3 * a));
        wipe.mesh!.setColorAt(i, tint);
      });
      wipe.mesh.instanceMatrix.needsUpdate = true;
      if (wipe.mesh.instanceColor) wipe.mesh.instanceColor.needsUpdate = true;
    }

    if (current >= 0) {
      rigs[current].group.getWorldPosition(world);
      focusLight.position.copy(world).add(new Vector3(0, 0.35, 0.6));
    }
    focusLight.intensity = 2.2 * maxFocus;

    // Camera: dolly in as the phone opens, drift toward the layer in focus, step aside for the outro.
    const layout = opts.layout();
    const dist =
      lerp(1.35 * layout.distance, layout.distance, smoothstep(0, 0.1, p)) *
      (p > OUTRO_START ? lerp(1, 0.92, smoothstep(OUTRO_START, 1, p)) : 1);
    lookGoal.set(0, 0, 0);
    if (current >= 0) {
      rigs[current].group.getWorldPosition(world);
      lookGoal.lerp(world, 0.35 * maxFocus);
    }
    camGoal.set(lookGoal.x + 0.9, lookGoal.y + 0.9, dist);
    if (p > OUTRO_START) camGoal.x = lerp(camGoal.x, -0.6, smoothstep(OUTRO_START, 1, p));
    const k = reduced ? 1 : 1 - Math.exp(-3.5 * dt);
    camera.position.lerp(camGoal, k);
    look.lerp(lookGoal, k);
    camera.lookAt(look);
  };

  const frame = (now?: number) => {
    timer.update(now);
    update(Math.min(timer.getDelta(), 0.1), timer.getElapsed());
    if (composer) composer.render();
    else renderer.render(scene, camera);
    if (first) {
      first = false;
      opts.onFirstFrame?.();
    }
    if (running) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return {
    setProgress(p) {
      target = clamp(p, 0, 1);
      if (reduced && !running) frame();
    },
    setActive(active) {
      if (active === running) return;
      running = active;
      if (active) {
        timer.reset(); // skip the paused gap
        raf = requestAnimationFrame(frame);
      } else cancelAnimationFrame(raf);
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      timer.dispose();
      composer?.dispose();
      owned.forEach((o) => o.dispose());
      glowTex.dispose();
      envMap.dispose();
      glow.geometry.dispose();
      (glow.material as Material).dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss(); // free the GPU context now, not when the browser evicts it
    },
  };
}
