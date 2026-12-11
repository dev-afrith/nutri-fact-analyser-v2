import { prefersReducedMotion } from '../utils/a11y.js';

export async function mountHydrationBottle(container, initialRatio = 0) {
  if (!container) return { updateLevel: () => {}, destroy: () => {} };

  const clamped = Math.max(0, Math.min(1, initialRatio));
  if (prefersReducedMotion()) {
    return mountStaticSvgBottle(container, clamped);
  }

  let THREE;
  try {
    THREE = await import('three');
  } catch {
    return mountStaticSvgBottle(container, clamped);
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return mountStaticSvgBottle(container, clamped);
  }

  const width = container.clientWidth || 180;
  const height = container.clientHeight || 220;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
  camera.position.set(0, 0.2, 4.9);

  scene.add(new THREE.AmbientLight(0xffffff, 0.85));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
  keyLight.position.set(3, 5, 4);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x93ccff, 0.9);
  rimLight.position.set(-3, 1, -2);
  scene.add(rimLight);

  const bottleGroup = new THREE.Group();
  scene.add(bottleGroup);

  // Sculpted ergonomic bottle profile via LatheGeometry
  const bottlePts = [
    new THREE.Vector2(0.0, -1.1),
    new THREE.Vector2(0.58, -1.1),
    new THREE.Vector2(0.68, -0.98),
    new THREE.Vector2(0.68, -0.2),
    new THREE.Vector2(0.62, 0.15),
    new THREE.Vector2(0.68, 0.55),
    new THREE.Vector2(0.64, 0.88),
    new THREE.Vector2(0.32, 1.12),
    new THREE.Vector2(0.32, 1.32),
  ];
  const bottleGeo = new THREE.LatheGeometry(bottlePts, 40);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.1,
    metalness: 0.05,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    side: THREE.FrontSide,
  });
  const bottleMesh = new THREE.Mesh(bottleGeo, glassMat);
  bottleMesh.renderOrder = 2;
  bottleGroup.add(bottleMesh);

  // Threaded Ocean-Blue Cap
  const capMat = new THREE.MeshStandardMaterial({ color: 0x006398, roughness: 0.32, metalness: 0.12 });
  const capMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 32), capMat);
  capMesh.position.y = 1.42;
  bottleGroup.add(capMesh);

  // Dynamic Water Column + Animated Meniscus Surface
  const maxWaterHeight = 1.92;
  const waterGeo = new THREE.CylinderGeometry(0.59, 0.59, 1.0, 32);
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    roughness: 0.12,
    metalness: 0.04,
    transparent: true,
    opacity: 0.84,
    clearcoat: 0.6,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  bottleGroup.add(waterMesh);

  const meniscusGeo = new THREE.CircleGeometry(0.59, 32);
  meniscusGeo.rotateX(-Math.PI / 2);
  const meniscusMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.08,
    transparent: true,
    opacity: 0.92,
  });
  const meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
  bottleGroup.add(meniscusMesh);

  // Rising micro-bubbles
  const bubbleMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72 });
  const bubbles = Array.from({ length: 10 }).map((_, i) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.028 + (i % 3) * 0.012, 10, 10), bubbleMat);
    b.position.set(Math.sin(i * 1.9) * 0.36, -0.8 + i * 0.15, Math.cos(i * 2.3) * 0.36);
    bottleGroup.add(b);
    return b;
  });

  // Soft contact shadow disc
  const shadowMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.75, 32),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.14 })
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = -1.16;
  bottleGroup.add(shadowMesh);

  let currentRatio = clamped;
  let targetRatio = clamped;

  function applyWaterScale(r, waveOffset = 0) {
    const h = Math.max(0.03, r * maxWaterHeight);
    waterMesh.scale.y = h;
    waterMesh.position.y = -1.04 + h / 2;
    waterMesh.visible = r > 0.005;

    meniscusMesh.visible = r > 0.005;
    meniscusMesh.position.y = -1.04 + h + waveOffset;
    meniscusMesh.rotation.z = Math.sin(waveOffset * 40) * 0.03;
  }
  applyWaterScale(currentRatio);

  let isVisible = true;
  const observer = new IntersectionObserver(
    (entries) => { isVisible = entries[0]?.isIntersecting ?? true; },
    { threshold: 0.05 }
  );
  observer.observe(container);

  const onResize = () => {
    const w = container.clientWidth || 180;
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
    const wave = Math.sin(t * 2.4) * 0.012;
    applyWaterScale(currentRatio, wave);

    bottleGroup.rotation.y = Math.sin(t * 0.55) * 0.25;

    const topLimit = -1.04 + Math.max(0.1, currentRatio * maxWaterHeight) - 0.08;
    bubbles.forEach((b, idx) => {
      b.visible = currentRatio > 0.08;
      b.position.y += 0.007 + idx * 0.0008;
      if (b.position.y > topLimit) b.position.y = -0.98;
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
        <rect x="44" y="8" width="32" height="14" rx="4" fill="#006398"/>
        <path d="M36 32 C36 24 44 22 48 22 L72 22 C76 22 84 24 84 32 L88 46 L88 156 C88 164 82 168 74 168 L46 168 C38 168 32 164 32 156 L32 46 Z" fill="#E7F2FF" fill-opacity="0.45" stroke="#006398" stroke-width="2.5"/>
        <clipPath id="bottleClip"><rect x="34" y="28" width="52" height="136" rx="10"/></clipPath>
        <rect x="34" y="${y}" width="52" height="${fillHeight + 16}" fill="#0EA5E9" fill-opacity="0.82" clip-path="url(#bottleClip)"/>
      </svg>
    `;
  };
  render(initialRatio);
  return { updateLevel: render, destroy: () => {} };
}
