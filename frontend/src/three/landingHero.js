import { prefersReducedMotion } from '../utils/a11y.js';

function createAppleSkinTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#991b1b');
  grad.addColorStop(0.45, '#dc2626');
  grad.addColorStop(0.8, '#ef4444');
  grad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle vertical striations & lenticel flecks
  for (let i = 0; i < 80; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.10)' : 'rgba(127, 29, 29, 0.12)';
    ctx.fillRect(Math.random() * 256, 0, 2 + Math.random() * 4, 256);
  }
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = 'rgba(254, 249, 195, 0.35)';
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 0.8 + Math.random() * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBananaSkinTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, '#a3e635');
  grad.addColorStop(0.25, '#facc15');
  grad.addColorStop(0.75, '#fde047');
  grad.addColorStop(1, '#ca8a04');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 95; i++) {
    ctx.fillStyle = 'rgba(113, 63, 18, 0.28)';
    ctx.beginPath();
    ctx.ellipse(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 0.7 + Math.random(), Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCitrusBumpTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.fillStyle = i % 2 === 0 ? '#4d4d4d' : '#b8b8b8';
    ctx.beginPath();
    ctx.arc(x, y, 1.35, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function createStrawberryTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#fb7185');
  grad.addColorStop(0.3, '#e11d48');
  grad.addColorStop(1, '#9f1239');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Embedded golden achenes (seeds)
  for (let row = 16; row < 240; row += 22) {
    const offset = (row % 44 === 16) ? 0 : 12;
    for (let col = 10 + offset; col < 250; col += 24) {
      ctx.fillStyle = 'rgba(136, 19, 55, 0.55)';
      ctx.beginPath();
      ctx.ellipse(col, row + 1, 2.2, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.ellipse(col, row, 1.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildApple(THREE, appleTex) {
  const group = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, -0.56),
    new THREE.Vector2(0.24, -0.68),
    new THREE.Vector2(0.56, -0.62),
    new THREE.Vector2(0.79, -0.24),
    new THREE.Vector2(0.83, 0.18),
    new THREE.Vector2(0.65, 0.57),
    new THREE.Vector2(0.28, 0.68),
    new THREE.Vector2(0.0, 0.46),
  ];
  const geo = new THREE.LatheGeometry(pts, 48);
  const mat = new THREE.MeshPhysicalMaterial({
    map: appleTex,
    roughness: 0.22,
    metalness: 0.02,
    clearcoat: 0.72,
    clearcoatRoughness: 0.16,
    envMapIntensity: 1.15,
  });
  const body = new THREE.Mesh(geo, mat);
  body.castShadow = true;
  group.add(body);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.052, 0.36, 14),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 })
  );
  stem.position.set(0, 0.67, 0);
  stem.rotation.z = -0.18;
  group.add(stem);

  const leafGeo = new THREE.SphereGeometry(0.24, 20, 20);
  leafGeo.scale(1.65, 0.16, 0.72);
  const leaf = new THREE.Mesh(
    leafGeo,
    new THREE.MeshPhysicalMaterial({ color: 0x15803d, roughness: 0.38, clearcoat: 0.25 })
  );
  leaf.position.set(0.24, 0.75, 0.04);
  leaf.rotation.z = 0.42;
  group.add(leaf);
  return group;
}

function buildBanana(THREE, bananaTex) {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.75, -0.25, 0),
    new THREE.Vector3(-0.35, -0.52, 0.08),
    new THREE.Vector3(0.2, -0.48, 0.05),
    new THREE.Vector3(0.7, -0.08, 0),
    new THREE.Vector3(0.95, 0.42, -0.05),
  ]);
  const geo = new THREE.TubeGeometry(curve, 44, 0.19, 20, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const factor = 1 - 0.35 * Math.pow(Math.abs(x) / 1.05, 2.2);
    pos.setY(i, pos.getY(i) * (0.75 + 0.25 * factor));
    pos.setZ(i, pos.getZ(i) * factor);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({
    map: bananaTex,
    roughness: 0.42,
    metalness: 0.02,
    clearcoat: 0.18,
    envMapIntensity: 0.9,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  group.add(mesh);

  const tip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.075, 0.16, 12),
    new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.9 })
  );
  tip.position.set(0.97, 0.46, -0.05);
  tip.rotation.z = -0.5;
  group.add(tip);
  return group;
}

function buildOrange(THREE, bumpTex) {
  const group = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.62, 48, 48);
  geo.scale(1.02, 0.94, 1.02);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xea580c,
    roughness: 0.36,
    bumpMap: bumpTex,
    bumpScale: 0.028,
    clearcoat: 0.35,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1.05,
  });
  const body = new THREE.Mesh(geo, mat);
  body.castShadow = true;
  group.add(body);

  const calyx = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.11, 0.05, 8),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 })
  );
  calyx.position.y = 0.58;
  group.add(calyx);
  return group;
}

function buildStrawberry(THREE, berryTex, bumpTex) {
  const group = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, -0.54),
    new THREE.Vector2(0.18, -0.45),
    new THREE.Vector2(0.39, -0.15),
    new THREE.Vector2(0.46, 0.22),
    new THREE.Vector2(0.32, 0.45),
    new THREE.Vector2(0.0, 0.48),
  ];
  const geo = new THREE.LatheGeometry(pts, 36);
  const mat = new THREE.MeshPhysicalMaterial({
    map: berryTex,
    bumpMap: bumpTex,
    bumpScale: 0.012,
    roughness: 0.28,
    clearcoat: 0.42,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.0,
  });
  const berry = new THREE.Mesh(geo, mat);
  berry.castShadow = true;
  group.add(berry);

  // Organic flat calyx leaves
  const leafGeo = new THREE.SphereGeometry(0.13, 12, 12);
  leafGeo.scale(1.4, 0.18, 0.65);
  const crownMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.52 });
  for (let i = 0; i < 6; i++) {
    const petal = new THREE.Mesh(leafGeo, crownMat);
    const angle = (i / 6) * Math.PI * 2;
    petal.position.set(Math.cos(angle) * 0.16, 0.47, Math.sin(angle) * 0.16);
    petal.rotation.y = -angle;
    petal.rotation.z = -0.35;
    group.add(petal);
  }
  return group;
}

function buildAvocado(THREE, bumpTex) {
  const group = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, -0.58),
    new THREE.Vector2(0.34, -0.52),
    new THREE.Vector2(0.48, -0.22),
    new THREE.Vector2(0.42, 0.18),
    new THREE.Vector2(0.28, 0.52),
    new THREE.Vector2(0.0, 0.62),
  ];
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.scale(1, 1, 0.72);
  const skin = new THREE.MeshStandardMaterial({
    color: 0x14532d,
    roughness: 0.72,
    bumpMap: bumpTex,
    bumpScale: 0.032,
  });
  const body = new THREE.Mesh(geo, skin);
  body.castShadow = true;
  group.add(body);

  const flesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 36),
    new THREE.MeshPhysicalMaterial({ color: 0xbef264, roughness: 0.36, clearcoat: 0.15 })
  );
  flesh.scale.set(0.88, 1.25, 1);
  flesh.position.z = 0.245;
  group.add(flesh);

  const pit = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 28, 28),
    new THREE.MeshPhysicalMaterial({ color: 0x78350f, roughness: 0.24, clearcoat: 0.55, envMapIntensity: 1.1 })
  );
  pit.position.set(0, -0.14, 0.26);
  group.add(pit);
  return group;
}

export async function mountLandingHero(container) {
  if (!container) return () => {};

  if (prefersReducedMotion()) {
    renderStaticFallback(container);
    return () => {};
  }

  let THREE;
  let RoomEnvironment;
  try {
    THREE = await import('three');
    const envMod = await import('three/examples/jsm/environments/RoomEnvironment.js');
    RoomEnvironment = envMod.RoomEnvironment;
  } catch {
    renderStaticFallback(container);
    return () => {};
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    renderStaticFallback(container);
    return () => {};
  }

  const isMobile = window.innerWidth < 768;
  const width = container.clientWidth || 480;
  const height = container.clientHeight || 380;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isMobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 0.15, 6.8);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.8);
  keyLight.position.set(4.5, 6.5, 5.5);
  keyLight.castShadow = !isMobile;
  scene.add(keyLight);

  const emeraldRim = new THREE.DirectionalLight(0x68dba9, 0.85);
  emeraldRim.position.set(-5, -2, -3);
  scene.add(emeraldRim);

  const violetFill = new THREE.PointLight(0xd2bbff, 0.8, 14);
  violetFill.position.set(2.5, 2.5, 3);
  scene.add(violetFill);

  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  const bumpTex = createCitrusBumpTexture(THREE);
  const appleTex = createAppleSkinTexture(THREE);
  const bananaTex = createBananaSkinTexture(THREE);
  const berryTex = createStrawberryTexture(THREE);

  const apple = buildApple(THREE, appleTex);
  apple.position.set(-1.35, 0.55, 0.35);
  stageGroup.add(apple);

  const banana = buildBanana(THREE, bananaTex);
  banana.position.set(0.15, -1.05, 0.55);
  banana.rotation.z = 0.2;
  stageGroup.add(banana);

  const orange = buildOrange(THREE, bumpTex);
  orange.position.set(1.45, -0.15, 0.45);
  stageGroup.add(orange);

  const strawberry = buildStrawberry(THREE, berryTex, bumpTex);
  strawberry.position.set(0.45, 1.25, -0.2);
  strawberry.scale.setScalar(0.85);
  stageGroup.add(strawberry);

  const avocado = buildAvocado(THREE, bumpTex);
  avocado.position.set(-1.15, -0.95, -0.35);
  avocado.scale.setScalar(0.82);
  stageGroup.add(avocado);

  const particleCount = isMobile ? 12 : 22;
  const particleGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 6.5;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 4.5;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 3.0 - 0.5;
  }
  particleGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x68dba9,
    size: 0.065,
    transparent: true,
    opacity: 0.55,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  stageGroup.add(particles);

  let targetX = 0;
  let targetY = 0;
  const isTouchOnly = window.matchMedia && window.matchMedia('(hover: none)').matches;
  const onPointerMove = (e) => {
    if (isTouchOnly) return;
    const rect = container.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetX = nx * 0.35;
    targetY = -ny * 0.25;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const onResize = () => {
    const w = container.clientWidth || 480;
    const h = container.clientHeight || 380;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  let isVisible = true;
  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.05 }
  );
  observer.observe(container);

  let animId = 0;
  const clock = new THREE.Clock();

  function animate() {
    animId = requestAnimationFrame(animate);
    if (!isVisible || document.hidden) return;
    const t = clock.getElapsedTime();

    apple.position.y = 0.55 + Math.sin(t * 1.1) * 0.14;
    apple.rotation.y = t * 0.4;

    banana.position.y = -1.05 + Math.cos(t * 1.0) * 0.12;
    banana.rotation.y = Math.sin(t * 0.5) * 0.45;

    orange.position.y = -0.15 + Math.sin(t * 1.25 + 1.1) * 0.14;
    orange.rotation.y = -t * 0.35;

    strawberry.position.y = 1.25 + Math.cos(t * 1.4) * 0.11;
    strawberry.rotation.y = t * 0.55;

    avocado.position.y = -0.95 + Math.sin(t * 0.95 + 2.1) * 0.11;
    avocado.rotation.y = Math.sin(t * 0.4) * 0.5;

    particles.rotation.y = t * 0.06;

    stageGroup.rotation.y += (targetX - stageGroup.rotation.y) * 0.05;
    stageGroup.rotation.x += (targetY - stageGroup.rotation.x) * 0.05;

    renderer.render(scene, camera);
  }
  animate();

  return () => {
    cancelAnimationFrame(animId);
    observer.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);
    bumpTex.dispose();
    appleTex.dispose();
    bananaTex.dispose();
    berryTex.dispose();
    envTex.dispose();
    pmremGenerator.dispose();
    renderer.dispose();
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  };
}

function renderStaticFallback(container) {
  container.innerHTML = `
    <div class="w-full h-full min-h-[300px] rounded-xl overflow-hidden relative bg-gradient-to-br from-light-primary-container via-light-secondary-container to-light-tertiary-container dark:from-dark-primary-container dark:via-dark-secondary-container dark:to-dark-tertiary-container flex items-center justify-center p-8 shadow-ambient">
      <img src="/images/foods/apple.jpg" alt="Fresh Produce & Nutrition Intelligence" class="w-full h-full max-h-[300px] object-cover rounded-lg" />
    </div>
  `;
}
