import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/**
 * Adegan 3D beranda: pulau kecil dengan gedung sekolah beratap merah (seperti
 * pada logo) dan maskot burung julang Papua (taun-taun) berseragam SMA.
 * Semua bentuk dibuat dari geometri dasar, tanpa file model.
 */
export function createHeroScene(canvas: HTMLCanvasElement, reducedMotion: boolean) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9e6f2, 2.5));
  const sun = new THREE.DirectionalLight(0xfff3dc, 2.2);
  sun.position.set(4, 7, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -4.5;
  sun.shadow.camera.right = sun.shadow.camera.top = 4.5;
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x7dbdff, 1.2);
  rim.position.set(-5, 3, -4);
  scene.add(rim);

  // ---------- Pembantu ----------
  const materials = new Map<string, THREE.MeshStandardMaterial>();
  const mat = (color: number, roughness = 0.55) => {
    const key = `${color}-${roughness}`;
    let m = materials.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({ color, roughness });
      materials.set(key, m);
    }
    return m;
  };

  type Vec3 = [number, number, number];
  const add = (
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    color: number,
    position: Vec3,
    scale: Vec3 = [1, 1, 1],
    rotation: Vec3 = [0, 0, 0],
    roughness = 0.55
  ) => {
    const mesh = new THREE.Mesh(geometry, mat(color, roughness));
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    mesh.rotation.set(...rotation);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const group = (parent: THREE.Object3D, position: Vec3) => {
    const g = new THREE.Group();
    g.position.set(...position);
    parent.add(g);
    return g;
  };
  const sphere = new THREE.SphereGeometry(1, 28, 20);
  const box = (w: number, h: number, d: number, r = 0.05) =>
    new RoundedBoxGeometry(w, h, d, 3, r);
  const cyl = (top: number, bottom: number, h: number, seg = 28) =>
    new THREE.CylinderGeometry(top, bottom, h, seg);

  const world = new THREE.Group();
  scene.add(world);

  // ---------- Pulau ----------
  const lathe = (points: [number, number][]) =>
    new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 40);
  add(
    world,
    lathe([[0, -1.75], [0.55, -1.6], [1.15, -1.2], [1.9, -0.8], [2.6, -0.42], [2.75, -0.2]]),
    0xd9ab7c, [0, 0, 0], [1, 1, 0.82], [0, 0, 0], 0.9
  );
  add(
    world,
    lathe([[2.72, -0.24], [2.95, -0.2], [3.0, -0.12], [2.9, -0.04], [2.5, 0], [0, 0]]),
    0xf7dfa6, [0, 0, 0], [1, 1, 0.82], [0, 0, 0], 0.9
  );
  add(
    world,
    lathe([[2.45, -0.04], [2.55, 0.03], [2.5, 0.12], [2.3, 0.17], [0, 0.18]]),
    0x6fd07a, [-0.05, 0, -0.1], [1, 1, 0.8], [0, 0, 0], 0.85
  );
  // Jalan setapak
  add(world, box(0.62, 0.05, 1.75, 0.02), 0xfff0cf, [-0.75, 0.17, 0.95], [1, 1, 1], [0, 0.15, 0], 0.9);

  // ---------- Gedung sekolah ----------
  const school = group(world, [-0.75, 0.18, -0.75]);
  add(school, box(3.1, 1.15, 1.15), 0xfffaf0, [0, 0.58, 0]);
  add(school, box(3.25, 0.16, 1.3), 0x8fb9e8, [0, 0.08, 0]);
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-0.85, 0);
  roofShape.lineTo(0.85, 0);
  roofShape.lineTo(0, 0.78);
  roofShape.closePath();
  const roofGeo = (depth: number) =>
    new THREE.ExtrudeGeometry(roofShape, {
      depth, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3,
    }).translate(0, 0, -depth / 2);
  add(school, roofGeo(3.2), 0xd8343f, [0, 1.16, 0], [1, 1, 1], [0, Math.PI / 2, 0]);
  // Bagian depan tengah
  add(school, box(1.15, 1.25, 0.5), 0xfffaf0, [0, 0.62, 0.62]);
  add(school, roofGeo(0.75), 0xe8424b, [0, 1.24, 0.62], [0.82, 0.85, 1]);
  add(school, cyl(0.17, 0.17, 0.06), 0xffc83d, [0, 1.5, 1.06], [1, 1, 1], [Math.PI / 2, 0, 0]);
  add(school, box(0.42, 0.78, 0.08), 0x1f6fd6, [0, 0.45, 0.87]);
  add(school, sphere, 0xffc83d, [0.12, 0.45, 0.93], [0.035, 0.035, 0.035]);
  for (const x of [-1.2, -0.8, 0.8, 1.2]) {
    add(school, box(0.3, 0.46, 0.07), 0xffffff, [x, 0.66, 0.58]);
    add(school, box(0.22, 0.38, 0.07), 0x6cbcff, [x, 0.66, 0.6], [1, 1, 1], [0, 0, 0], 0.2);
  }
  for (const x of [-0.5, 0.5]) add(school, cyl(0.07, 0.08, 1.2, 16), 0xdceeff, [x, 0.62, 0.98]);
  for (let i = 0; i < 2; i++) {
    add(school, box(1.1 - i * 0.16, 0.1, 0.34), 0xdceeff, [0, 0.05 + i * 0.1, 1.12 - i * 0.12]);
  }

  // ---------- Tiang bendera ----------
  const pole = group(world, [-2.15, 0.15, 0.75]);
  add(pole, cyl(0.2, 0.24, 0.14), 0xffffff, [0, 0.07, 0]);
  add(pole, cyl(0.035, 0.04, 2.5, 12), 0xf2f6fb, [0, 1.3, 0]);
  add(pole, sphere, 0xffc83d, [0, 2.58, 0], [0.08, 0.08, 0.08]);
  const flag = group(pole, [0.04, 2.5, 0]);
  const flagGeoTop = new THREE.PlaneGeometry(0.85, 0.28, 14, 1).translate(0.425, -0.14, 0);
  const flagGeoBottom = new THREE.PlaneGeometry(0.85, 0.28, 14, 1).translate(0.425, -0.42, 0);
  add(flag, flagGeoTop, 0xe22a35, [0, 0, 0]);
  add(flag, flagGeoBottom, 0xffffff, [0, 0, 0]);
  mat(0xe22a35).side = THREE.DoubleSide;
  mat(0xffffff).side = THREE.DoubleSide;

  // ---------- Pohon kelapa ----------
  const palms: THREE.Group[] = [];
  const addPalm = (position: Vec3, scale: number, lean: number) => {
    const palm = group(world, position);
    palm.scale.setScalar(scale);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(lean * 0.3, 0.8, 0),
      new THREE.Vector3(lean, 1.75, 0),
    ]);
    add(palm, new THREE.TubeGeometry(curve, 16, 0.1, 10), 0xb98352, [0, 0, 0]);
    const crown = group(palm, [lean, 1.75, 0]);
    for (let i = 0; i < 7; i++) {
      const arm = group(crown, [0, 0, 0]);
      arm.rotation.y = (i / 7) * Math.PI * 2;
      add(arm, sphere, i % 2 ? 0x2fb765 : 0x47c978, [0.48, 0.02, 0], [0.52, 0.06, 0.15], [0, 0, -0.35]);
    }
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      add(crown, sphere, 0x8a5a33, [Math.cos(a) * 0.12, -0.1, Math.sin(a) * 0.12], [0.1, 0.11, 0.1]);
    }
    palms.push(crown);
  };
  addPalm([2.0, 0.1, -0.55], 1.15, 0.35);
  addPalm([-2.3, 0.1, -0.7], 0.95, -0.35);

  // Semak dan bunga
  for (const [x, z, s] of [[-1.75, 0.15, 0.2], [1.45, -0.55, 0.26], [0.35, 0.25, 0.17], [-1.5, 1.25, 0.16], [1.95, 0.65, 0.2]]) {
    add(world, sphere, 0x3fbf6d, [x, 0.22, z], [s, s * 0.8, s]);
    add(world, sphere, 0xff8fa3, [x + s * 0.4, 0.22 + s * 0.65, z + s * 0.5], [0.05, 0.05, 0.05]);
  }

  // Tifa, alat musik khas pada logo sekolah
  const tifa = group(world, [-0.15, 0.18, 1.6]);
  tifa.rotation.z = 0.1;
  add(tifa, lathe([[0.2, 0], [0.14, 0.25], [0.15, 0.4], [0.24, 0.62], [0.25, 0.68]]), 0xa9652f, [0, 0, 0]);
  add(tifa, cyl(0.25, 0.25, 0.04), 0xfff0d2, [0, 0.68, 0]);
  add(tifa, new THREE.TorusGeometry(0.24, 0.03, 8, 28), 0xffc83d, [0, 0.62, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);

  // ---------- Maskot julang Papua / taun-taun jantan (Rhyticeros plicatus) ----------
  const bird = group(world, [1.15, 0.17, 1.0]);
  bird.rotation.y = -0.25;
  bird.scale.setScalar(1.22);
  const BLACK = 0x222b3f;
  const SHEEN = 0x35415d;
  const GOLD = 0xdb8a35;
  const RUFOUS = 0xb9651f;

  // Tabung melengkung yang meruncing, untuk paruh dan tanduk (casque).
  const taperMaterials: THREE.Material[] = [];
  const addTaper = (
    parent: THREE.Object3D,
    points: [number, number][],
    radii: number[],
    width: number,
    colors: number[]
  ) => {
    const curve = new THREE.CatmullRomCurve3(points.map(([y, z]) => new THREE.Vector3(0, y, z)));
    const SEG = 30;
    const RAD = 20;
    const pos: number[] = [];
    const col: number[] = [];
    const index: number[] = [];
    const palette = colors.map((c) => new THREE.Color(c));
    const sample = (t: number, count: number) => {
      const f = t * (count - 1);
      const i = Math.min(Math.floor(f), count - 2);
      return { i, k: THREE.MathUtils.smoothstep(f - i, 0, 1) };
    };
    const c = new THREE.Color();
    for (let s = 0; s <= SEG; s++) {
      const t = s / SEG;
      const center = curve.getPoint(t);
      const tangent = curve.getTangent(t);
      const r = sample(t, radii.length);
      const radius = THREE.MathUtils.lerp(radii[r.i], radii[r.i + 1], r.k);
      const p = sample(t, palette.length);
      c.copy(palette[p.i]).lerp(palette[p.i + 1], p.k);
      for (let a = 0; a < RAD; a++) {
        const angle = (a / RAD) * Math.PI * 2;
        const up = Math.sin(angle) * radius;
        pos.push(
          Math.cos(angle) * radius * width,
          center.y + tangent.z * up,
          center.z - tangent.y * up
        );
        col.push(c.r, c.g, c.b);
        if (s < SEG) {
          const b = (a + 1) % RAD;
          const i0 = s * RAD + a;
          const i1 = s * RAD + b;
          index.push(i0, i0 + RAD, i1, i1, i0 + RAD, i1 + RAD);
        }
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    const material = new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.35, side: THREE.DoubleSide,
    });
    taperMaterials.push(material);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const body = group(bird, [0, 0.95, 0]);
  add(body, sphere, BLACK, [0, 0, 0], [0.65, 0.78, 0.6], [0, 0, 0], 0.4);
  // Kemeja putih, celana abu-abu, sabuk, dan dasi SMA
  add(body, sphere, 0xffffff, [0, -0.03, 0.16], [0.52, 0.62, 0.5]);
  add(body, sphere, 0x8b97ab, [0, -0.36, 0.02], [0.6, 0.43, 0.6]);
  add(body, new THREE.TorusGeometry(0.585, 0.045, 10, 40), 0x27324a, [0, -0.16, 0.04], [1, 1, 1], [Math.PI / 2, 0, 0]);
  add(body, box(0.15, 0.1, 0.05, 0.02), 0xffc83d, [0, -0.16, 0.65]);
  add(body, sphere, 0x5f6d86, [0, 0.36, 0.6], [0.09, 0.07, 0.06]);
  add(body, sphere, 0x7a879e, [0, 0.13, 0.66], [0.1, 0.23, 0.05]);
  // Ekor putih polos
  for (const s of [-0.35, 0, 0.35]) {
    const feather = group(body, [s * 0.5, -0.32, -0.5]);
    feather.rotation.set(0.45, s, 0);
    add(feather, sphere, 0xfdfeff, [0, 0, -0.35], [0.14, 0.06, 0.5]);
  }
  // Kaki
  for (const s of [-1, 1]) {
    add(bird, cyl(0.06, 0.06, 0.28, 12), 0xe9a23b, [s * 0.23, 0.15, 0]);
    add(bird, sphere, 0xe9a23b, [s * 0.23, 0.04, 0.12], [0.17, 0.06, 0.24]);
  }

  // Leher dan kepala, menoleh agar paruhnya terlihat dari samping
  add(body, sphere, GOLD, [0, 0.6, 0.02], [0.42, 0.34, 0.4], [0, 0, 0], 0.6);
  const HEAD_TURN = -0.68;
  const head = group(body, [0, 0.98, 0.04]);
  head.rotation.y = HEAD_TURN;
  add(head, sphere, GOLD, [0, 0, 0], [0.5, 0.5, 0.5], [0, 0, 0], 0.6);
  // Jambul belakang
  for (const [y, z, tilt] of [[0.4, -0.24, 0.95], [0.27, -0.4, 0.7], [0.09, -0.47, 0.4], [-0.1, -0.46, 0.1]]) {
    add(head, sphere, RUFOUS, [0, y, z], [0.15, 0.09, 0.22], [tilt, 0, 0], 0.6);
  }
  const eyes: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const eye = group(head, [s * 0.35, 0.1, 0.28]);
    eye.rotation.y = s * 0.72;
    add(eye, sphere, 0xb5dcf2, [0, 0, 0], [0.2, 0.225, 0.1]);
    add(eye, sphere, 0xfdfeff, [0, 0, 0.035], [0.165, 0.19, 0.1]);
    add(eye, sphere, 0xa83a1e, [-s * 0.03, -0.01, 0.092], [0.115, 0.14, 0.05]);
    add(eye, sphere, 0x10182f, [-s * 0.03, -0.01, 0.115], [0.08, 0.1, 0.045], [0, 0, 0], 0.15);
    add(eye, sphere, 0xfdfeff, [0.005, 0.04, 0.155], [0.034, 0.04, 0.02], [0, 0, 0], 0.1);
    eyes.push(eye);
    add(head, sphere, 0xff8fa3, [s * 0.41, -0.17, 0.24], [0.075, 0.05, 0.05], [0, s * 0.8, 0]);
  }
  // Paruh atas: pangkal cokelat kemerahan ke gading
  addTaper(head, [[-0.04, 0.28], [-0.01, 0.66], [-0.12, 1.06], [-0.4, 1.38]],
    [0.22, 0.22, 0.15, 0.012], 0.82, [0x8f3d1b, 0xd9a860, 0xf7e3b4, 0xfff3d6]);
  // Paruh bawah, bisa terbuka
  const jaw = group(head, [0, -0.22, 0.32]);
  addTaper(jaw, [[0, 0], [-0.04, 0.33], [-0.15, 0.64], [-0.32, 0.9]],
    [0.16, 0.14, 0.09, 0.01], 0.85, [0x9c4a24, 0xeac98a, 0xfff0cc]);
  // Tanduk pendek berlipat-lipat di pangkal paruh
  [0.36, 0.47, 0.58, 0.69, 0.79].forEach((z, i) => {
    const h = 0.25 - i * 0.032;
    add(head, sphere, i % 2 ? 0xa8652c : 0xf0d190, [0, 0.2 - i * 0.012, z], [0.16 - i * 0.014, h, 0.078], [-0.18, 0, 0], 0.4);
  });
  // Kantung leher kebiruan
  add(head, sphere, 0xd3ecf7, [0, -0.4, 0.3], [0.21, 0.2, 0.19], [0.25, 0, 0], 0.5);
  // Sayap
  const makeWing = (s: 1 | -1) => {
    const wing = group(body, [s * 0.58, 0.28, 0]);
    add(wing, sphere, BLACK, [s * 0.14, -0.3, 0], [0.16, 0.44, 0.3], [0, 0, s * 0.28], 0.4);
    add(wing, sphere, SHEEN, [s * 0.2, -0.45, 0.03], [0.12, 0.32, 0.22], [0, 0, s * 0.32], 0.4);
    for (const k of [0, 1, 2]) {
      add(wing, sphere, k === 1 ? SHEEN : BLACK, [s * (0.2 + k * 0.05), -0.66 + k * 0.07, 0.1 - k * 0.12], [0.07, 0.2, 0.08], [0, 0, s * 0.3], 0.4);
    }
    return wing;
  };
  const wingWave = makeWing(1);
  const wingBook = makeWing(-1);
  wingWave.rotation.z = 2.0;
  wingBook.rotation.set(-0.5, 0, -0.12);
  // Buku
  const book = group(body, [-0.58, -0.16, 0.5]);
  book.rotation.set(-0.2, 0.3, -0.12);
  add(book, box(0.46, 0.56, 0.16, 0.03), 0x1d7df2, [0, 0, 0]);
  add(book, box(0.44, 0.5, 0.12, 0.02), 0xfffdf5, [-0.03, 0, 0]);
  add(book, box(0.22, 0.06, 0.02, 0.008), 0xffc83d, [0.02, 0.1, 0.085]);

  // ---------- Awan dan benda melayang ----------
  const clouds: { g: THREE.Group; x: number; speed: number }[] = [];
  const cloudMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 1, emissive: 0xbfe0ff, emissiveIntensity: 0.35,
  });
  for (const [x, y, z, s, speed] of [[-2.1, 3.15, -1.9, 0.55, 0.22], [2.45, 3.45, -2, 0.48, 0.3], [2.4, -0.75, 1.3, 0.5, 0.26], [-2.2, -1.0, 1.4, 0.42, 0.34]]) {
    const g = group(world, [x, y, z]);
    g.scale.setScalar(s);
    for (const [px, py, r] of [[-0.75, 0, 0.45], [0, 0.18, 0.65], [0.7, 0, 0.48], [0.2, -0.12, 0.5]]) {
      const puff = new THREE.Mesh(sphere, cloudMaterial);
      puff.position.set(px, py, 0);
      puff.scale.set(r, r * 0.8, r * 0.8);
      g.add(puff);
    }
    clouds.push({ g, x, speed });
  }

  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.14 : 0.3;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  starShape.closePath();
  const star = add(
    world,
    new THREE.ExtrudeGeometry(starShape, { depth: 0.08, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4 }).center(),
    0xffc83d, [-0.75, 3.1, 0], [1, 1, 1], [0, 0, 0], 0.3
  );
  // ---------- Ukuran, interaksi, dan loop ----------
  let targetX = 0;
  let targetY = 0;
  let jump = 0;
  let frame = 0;
  let running = false;
  let previous = 0;
  let time = 0;

  const draw = () => renderer.render(scene, camera);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const visible = Math.max(6.3, 6.75 / camera.aspect);
    const distance = visible / 2 / Math.tan(THREE.MathUtils.degToRad(14));
    camera.position.set(0, 1.1 + distance * 0.17, distance);
    camera.lookAt(0.12, 1.1, 0);
    camera.updateProjectionMatrix();
    draw();
  };

  const animate = (now: number) => {
    if (!running) return;
    frame = requestAnimationFrame(animate);
    // Dibatasi sekitar 30 fps agar ringan di perangkat lama.
    if (now - previous < 30) return;
    const dt = Math.min((now - previous) / 1000, 0.1);
    previous = now;
    time += dt;

    world.rotation.y += (targetX * 0.32 - world.rotation.y) * 0.08;
    world.rotation.x += (targetY * 0.1 - world.rotation.x) * 0.08;
    world.position.y = Math.sin(time * 0.9) * 0.07;

    jump = Math.max(0, jump - dt * 1.4);
    bird.position.y = 0.17 + Math.sin(jump * Math.PI) * 0.5;
    body.scale.y = 1 + Math.sin(time * 2.4) * 0.012;
    head.rotation.y += (HEAD_TURN + targetX * 0.4 - head.rotation.y) * 0.1;
    // Paruh berkicau sesekali, atau saat melompat.
    const chirp = jump > 0 || time % 5 < 0.9 ? Math.abs(Math.sin(time * 9)) : 0;
    jaw.rotation.x = chirp * 0.22;
    wingBook.rotation.z = -0.12 - Math.sin(jump * Math.PI) * 0.35;
    wingWave.rotation.z = 2.0 + Math.sin(time * 5) * 0.25 * (0.6 + 0.4 * Math.sin(time * 0.8));
    head.rotation.z = Math.sin(time * 1.3) * 0.05;
    const blink = time % 3.6 < 0.13 ? 0.1 : 1;
    for (const eye of eyes) eye.scale.y = blink;

    for (const g of [flagGeoTop, flagGeoBottom]) {
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        p.setZ(i, Math.sin(x * 7 - time * 5) * 0.08 * x);
      }
      p.needsUpdate = true;
    }
    palms.forEach((c, i) => { c.rotation.z = Math.sin(time * 1.1 + i * 2) * 0.06; });
    clouds.forEach(({ g, x, speed }, i) => { g.position.x = x + Math.sin(time * speed + i) * 0.3; });
    star.rotation.y = time * 0.9;
    draw();
  };

  const start = () => {
    if (running || reducedMotion) return;
    running = true;
    previous = performance.now();
    frame = requestAnimationFrame(animate);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(frame);
  };

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    start,
    stop,
    point(x: number, y: number) {
      targetX = x;
      targetY = y;
    },
    jump() {
      if (jump === 0) jump = 1;
    },
    dispose() {
      stop();
      observer.disconnect();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      materials.forEach((m) => m.dispose());
      cloudMaterial.dispose();
      taperMaterials.forEach((m) => m.dispose());
      renderer.dispose();
    },
  };
}
