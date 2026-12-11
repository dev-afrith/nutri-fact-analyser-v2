import { prefersReducedMotion } from '../utils/a11y.js';

function createCitrusBumpTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 320; i++) {
    const x = Math.random() * 128;
    const y = Math.random() * 128;
    ctx.fillStyle = i % 2 === 0 ? '#555555' : '#aaaaaa';
    ctx.beginPath();
    ctx.arc(x, y, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function buildApple(THREE) {
  const group = new THREE.Group();
  // Authentic indented apple profile via LatheGeometry
  const pts = [
    new THREE.Vector2(0.0, -0.58),
    new THREE.Vector2(0.22, -0.68),
    new THREE.Vector2(0.54, -0.62),
    new THREE.Vector2(0.78, -0.25),
    new THREE.Vector2(0.82, 0.18),
    new THREE.Vector2(0.65, 0.56),
    new THREE.Vector2(0.28, 0.68),
    new THREE.Vector2(0.0, 0.48),
  ];
  const geo = new THREE.LatheGeometry(pts, 40);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    roughness: 0.24,
    metalness: 0.04,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
  });
  const body = new THREE.Mesh(geo, mat);
  body.castShadow = true;
  group.add(body);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.055, 0.38, 12),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 })
  );
  stem.position.set(0, 0.68, 0);
  stem.rotation.z = -0.18;
  group.add(stem);

  const leafGeo = new THREE.SphereGeometry(0.26, 18, 18);
  leafGeo.scale(1.6, 0.2, 0.72);
  const leaf = new THREE.Mesh(
    leafGeo,
    new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.42 })
  );
  leaf.position.set(0.24, 0.76, 0.04);
  leaf.rotation.z = 0.45;
  group.add(leaf);
  return group;
}

function buildBanana(THREE) {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.75, -0.25, 0),
    new THREE.Vector3(-0.35, -0.52, 0.08),
    new THREE.Vector3(0.2, -0.48, 0.05),
    new THREE.Vector3(0.7, -0.08, 0),
    new THREE.Vector3(0.95, 0.42, -0.05),
  ]);
  const geo = new THREE.TubeGeometry(curve, 36, 0.19, 16, false);
  // Taper ends slightly
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const factor = 1 - 0.35 * Math.pow(Math.abs(x) / 1.05, 2.2);
    pos.setY(i, pos.getY(i) * (0.75 + 0.25 * factor));
    pos.setZ(i, pos.getZ(i) * factor);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.42,
    metalness: 0.02,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  group.add(mesh);

  const tip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.08, 0.16, 10),
    new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.9 })
  );
  tip.position.set(0.97, 0.46, -0.05);
  tip.rotation.z = -0.5;
  group.add(tip);
  return group;
}

function buildOrange(THREE, bumpTex) {
  const group = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.62, 36, 36);
  geo.scale(1.02, 0.94, 1.02);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    roughness: 0.48,
    bumpMap: bumpTex,
    bumpScale: 0.025,
  });
  const body = new THREE.Mesh(geo, mat);
  body.castShadow = true;
  group.add(body);

  const calyx = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.12, 0.06, 6),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 })
  );
  calyx.position.y = 0.58;
  group.add(calyx);
  return group;
}

function buildStrawberry(THREE) {
  const group = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, -0.52),
    new THREE.Vector2(0.18, -0.44),
    new THREE.Vector2(0.38, -0.15),
    new THREE.Vector2(0.45, 0.22),
    new THREE.Vector2(0.32, 0.44),
    new THREE.Vector2(0.0, 0.48),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    roughness: 0.35,
    clearcoat: 0.35,
  });
  const berry = new THREE.Mesh(geo, mat);
  berry.castShadow = true;
  group.add(berry);

  // Calyx crown
  const crownMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6 });
  for (let i = 0; i < 5; i++) {
    const petal = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 6), crownMat);
    const angle = (i / 5) * Math.PI * 2;
    petal.position.set(Math.cos(angle) * 0.14, 0.48, Math.sin(angle) * 0.14);
    petal.rotation.z = -Math.cos(angle) * 0.9;
    petal.rotation.x = Math.sin(angle) * 0.9;
    group.add(petal);
  }
  return group;
}

function buildAvocado(THREE) {
  const group = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, -0.58),
    new THREE.Vector2(0.34, -0.52),
    new THREE.Vector2(0.48, -0.22),
    new THREE.Vector2(0.42, 0.18),
    new THREE.Vector2(0.28, 0.52),
    new THREE.Vector2(0.0, 0.62),
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.scale(1, 1, 0.72);
  const skin = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.78 });
  const body = new THREE.Mesh(geo, skin);
  body.castShadow = true;
  group.add(body);

  // Inner flesh highlight disc
  const flesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 28),
    new THREE.MeshStandardMaterial({ color: 0xbef264, roughness: 0.45 })
  );
  flesh.scale.set(0.88, 1.25, 1);
  flesh.position.z = 0.24;
  group.add(flesh);

  // Pit
  const pit = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.35 })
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
  try {
    THREE = await import('three');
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
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 0.15, 6.8);

  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.6);
  keyLight.position.set(4.5, 6.5, 5.5);
  keyLight.castShadow = !isMobile;
  scene.add(keyLight);

  const emeraldRim = new THREE.DirectionalLight(0x68dba9, 0.85);
  emeraldRim.position.set(-5, -2, -3);
  scene.add(emeraldRim);

  const violetFill = new THREE.PointLight(0xd2bbff, 0.9, 14);
  violetFill.position.set(2.5, 2.5, 3);
  scene.add(violetFill);

  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  const bumpTex = createCitrusBumpTexture(THREE);

  const apple = buildApple(THREE);
  apple.position.set(-1.35, 0.55, 0.35);
  stageGroup.add(apple);

  const banana = buildBanana(THREE);
  banana.position.set(0.15, -1.05, 0.55);
  banana.rotation.z = 0.2;
  stageGroup.add(banana);

  const orange = buildOrange(THREE, bumpTex);
  orange.position.set(1.45, -0.15, 0.45);
  stageGroup.add(orange);

  const strawberry = buildStrawberry(THREE);
  strawberry.position.set(0.45, 1.25, -0.2);
  strawberry.scale.setScalar(0.85);
  stageGroup.add(strawberry);

  const avocado = buildAvocado(THREE);
  avocado.position.set(-1.15, -0.95, -0.35);
  avocado.scale.setScalar(0.82);
  stageGroup.add(avocado);

  // Subtle floating botanical particles (Effect 11)
  const particleCount = isMobile ? 14 : 26;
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
    size: 0.075,
    transparent: true,
    opacity: 0.65,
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
    (entries) => { isVisible = entries[0]?.isIntersecting ?? true; },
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
      <img src="/images/fallbacks/food-placeholder.svg" alt="Botanical Nutrition Intelligence" class="w-48 h-48 object-contain" />
    </div>
  `;
}
