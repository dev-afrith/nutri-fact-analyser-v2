import { prefersReducedMotion } from '../utils/a11y.js';

function createSoftShadowTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.34)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.12)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

export async function mountHydrationBottle(container, initialRatio = 0) {
  if (!container) return { updateLevel: () => {}, destroy: () => {} };

  const clamped = Math.max(0, Math.min(1, initialRatio));
  if (prefersReducedMotion()) {
    return mountStaticSvgBottle(container, clamped);
  }

  let THREE;
  let RoomEnvironment;
  try {
    THREE = await import('three');
    const envMod = await import('three/examples/jsm/environments/RoomEnvironment.js');
    RoomEnvironment = envMod.RoomEnvironment;
  } catch {
    return mountStaticSvgBottle(container, clamped);
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return mountStaticSvgBottle(container, clamped);
  }

  const width = container.clientWidth || 200;
  const height = container.clientHeight || 220;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 50);
  camera.position.set(0, 0.25, 5.15);
  camera.lookAt(0, 0.1, 0);

  // Studio 3-point lighting
  scene.add(new THREE.AmbientLight(0xf0f9ff, 0.55));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
  keyLight.position.set(3.5, 5.5, 4.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.1);
  rimLight.position.set(-3.8, 1.5, -2.5);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.65);
  fillLight.position.set(0, -2.5, 3.0);
  scene.add(fillLight);

  const bottleGroup = new THREE.Group();
  scene.add(bottleGroup);

  // Smooth borosilicate bottle silhouette (64 radial segments)
  const bottlePts = [
    new THREE.Vector2(0.0, -1.14),
    new THREE.Vector2(0.46, -1.14),
    new THREE.Vector2(0.62, -1.08),
    new THREE.Vector2(0.67, -0.96),
    new THREE.Vector2(0.67, -0.35),
    new THREE.Vector2(0.635, 0.12),
    new THREE.Vector2(0.665, 0.52),
    new THREE.Vector2(0.64, 0.82),
    new THREE.Vector2(0.48, 0.99),
    new THREE.Vector2(0.32, 1.11),
    new THREE.Vector2(0.30, 1.28),
    new THREE.Vector2(0.33, 1.30),
    new THREE.Vector2(0.28, 1.32),
  ];
  const bottleGeo = new THREE.LatheGeometry(bottlePts, 64);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf6ff,
    roughness: 0.05,
    metalness: 0.0,
    transmission: 0.92,
    ior: 1.5,
    thickness: 0.35,
    attenuationColor: new THREE.Color(0xdbeafe),
    attenuationDistance: 3.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.35,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
  });
  const bottleMesh = new THREE.Mesh(bottleGeo, glassMat);
  bottleMesh.renderOrder = 3;
  bottleGroup.add(bottleMesh);

  // Thick refractive glass base puck
  const baseGeo = new THREE.CylinderGeometry(0.61, 0.56, 0.1, 48);
  const baseMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.08,
    transmission: 0.85,
    ior: 1.52,
    thickness: 0.5,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = -1.09;
  baseMesh.renderOrder = 2;
  bottleGroup.add(baseMesh);

  // Brushed stainless steel collar ring
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.22,
    metalness: 0.88,
    envMapIntensity: 1.2,
  });
  const collarMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.345, 0.07, 48), collarMat);
  collarMesh.position.y = 1.29;
  bottleGroup.add(collarMesh);

  // Anodized Ocean-Blue Cap with subtle chamfered top
  const capPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.345, 0.0),
    new THREE.Vector2(0.345, 0.22),
    new THREE.Vector2(0.31, 0.26),
    new THREE.Vector2(0.0, 0.26),
  ];
  const capMat = new THREE.MeshStandardMaterial({
    color: 0x006398,
    roughness: 0.28,
    metalness: 0.42,
    envMapIntensity: 1.1,
  });
  const capMesh = new THREE.Mesh(new THREE.LatheGeometry(capPts, 48), capMat);
  capMesh.position.y = 1.32;
  bottleGroup.add(capMesh);

  // Subtle volumetric measurement ticks on front glass
  const tickMat = new THREE.MeshBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.35 });
  for (let i = 1; i <= 4; i++) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(i % 2 === 0 ? 0.16 : 0.09, 0.012, 0.01), tickMat);
    tick.position.set(0, -1.0 + i * 0.44, 0.655);
    bottleGroup.add(tick);
  }

  // Realistic Water Column + Animated Meniscus Surface
  const maxWaterHeight = 1.84;
  const waterGeo = new THREE.CylinderGeometry(0.585, 0.59, 1.0, 48);
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    roughness: 0.05,
    metalness: 0.0,
    transmission: 0.62,
    ior: 1.333,
    thickness: 0.8,
    attenuationColor: new THREE.Color(0x0369a1),
    attenuationDistance: 1.6,
    clearcoat: 0.8,
    transparent: true,
    opacity: 0.88,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.renderOrder = 1;
  bottleGroup.add(waterMesh);

  const meniscusGeo = new THREE.CircleGeometry(0.585, 48, 0, Math.PI * 2);
  meniscusGeo.rotateX(-Math.PI / 2);
  const meniscusMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    roughness: 0.04,
    metalness: 0.05,
    clearcoat: 1.0,
    envMapIntensity: 1.5,
    transparent: true,
    opacity: 0.9,
  });
  const meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
  meniscusMesh.renderOrder = 1;
  bottleGroup.add(meniscusMesh);

  // Specular micro-bubbles rising inside water
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xf0f9ff,
    roughness: 0.05,
    transmission: 0.7,
    ior: 1.1,
    transparent: true,
    opacity: 0.75,
  });
  const bubbles = Array.from({ length: 14 }).map((_, i) => {
    const r = 0.018 + (i % 4) * 0.008;
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), bubbleMat);
    b.position.set(Math.sin(i * 2.1) * 0.36, -0.92 + i * 0.12, Math.cos(i * 2.7) * 0.36);
    b.renderOrder = 2;
    bottleGroup.add(b);
    return b;
  });

  // Soft studio contact shadow
  const shadowTex = createSoftShadowTexture(THREE);
  const shadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.9),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = -1.2;
  bottleGroup.add(shadowMesh);

  let currentRatio = clamped;
  let targetRatio = clamped;
  let pointerX = 0;

  const onPointerMove = (e) => {
    const rect = container.getBoundingClientRect();
    if (!rect.width) return;
    pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.55;
  };
  const onPointerLeave = () => {
    pointerX = 0;
  };
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerleave', onPointerLeave);

  function applyWaterScale(r, waveOffset = 0, t = 0) {
    const h = Math.max(0.03, r * maxWaterHeight);
    waterMesh.scale.y = h;
    waterMesh.position.y = -1.03 + h / 2;
    waterMesh.visible = r > 0.005;

    meniscusMesh.visible = r > 0.005;
    meniscusMesh.position.y = -1.03 + h + waveOffset;
    meniscusMesh.rotation.z = Math.sin(t * 2.1) * 0.035;
    meniscusMesh.rotation.x = Math.cos(t * 1.7) * 0.025;
  }
  applyWaterScale(currentRatio);

  let isVisible = true;
  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.05 }
  );
  observer.observe(container);

  const onResize = () => {
    const w = container.clientWidth || 200;
    const h = container.clientHeight || 220;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  let animId = 0;
  const clock = new THREE.Clock();

  function animate() {
    animId = requestAnimationFrame(animate);
    if (!isVisible || document.hidden) return;

    const t = clock.getElapsedTime();
    currentRatio += (targetRatio - currentRatio) * 0.08;
    const wave = Math.sin(t * 2.2) * 0.01;
    applyWaterScale(currentRatio, wave, t);

    const targetRotY = Math.sin(t * 0.45) * 0.22 + pointerX;
    bottleGroup.rotation.y += (targetRotY - bottleGroup.rotation.y) * 0.06;
    bottleGroup.rotation.z = Math.sin(t * 0.6) * 0.018;

    const topLimit = -1.03 + Math.max(0.1, currentRatio * maxWaterHeight) - 0.08;
    bubbles.forEach((b, idx) => {
      b.visible = currentRatio > 0.08;
      b.position.y += 0.0065 + idx * 0.0006;
      b.position.x += Math.sin(t * 2 + idx) * 0.0008;
      if (b.position.y > topLimit) b.position.y = -0.96;
    });

    renderer.render(scene, camera);
  }
  animate();

  return {
    updateLevel(newRatio) {
      targetRatio = Math.max(0, Math.min(1, newRatio));
    },
    destroy() {
      cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      envTex.dispose();
      pmremGenerator.dispose();
      shadowTex.dispose();
      renderer.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    },
  };
}

function mountStaticSvgBottle(container, initialRatio) {
  const render = (ratio) => {
    const pct = Math.round(Math.max(0, Math.min(1, ratio)) * 100);
    const fillHeight = Math.round((pct / 100) * 124);
    const y = 152 - fillHeight;
    container.innerHTML = `
      <svg viewBox="0 0 120 180" class="w-full h-full max-h-[210px] mx-auto" role="img" aria-label="Hydration bottle ${pct}% full">
        <defs>
          <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#0284C7" stop-opacity="0.92"/>
          </linearGradient>
        </defs>
        <rect x="44" y="8" width="32" height="14" rx="4" fill="#006398"/>
        <path d="M36 32 C36 24 44 22 48 22 L72 22 C76 22 84 24 84 32 L88 46 L88 156 C88 164 82 168 74 168 L46 168 C38 168 32 164 32 156 L32 46 Z" fill="#E7F2FF" fill-opacity="0.45" stroke="#006398" stroke-width="2.2"/>
        <clipPath id="bottleClip"><rect x="34" y="28" width="52" height="136" rx="10"/></clipPath>
        <rect x="34" y="${y}" width="52" height="${fillHeight + 16}" fill="url(#waterGrad)" clip-path="url(#bottleClip)"/>
      </svg>
    `;
  };
  render(initialRatio);
  return { updateLevel: render, destroy: () => {} };
}
