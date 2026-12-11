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
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return mountStaticSvgBottle(container, clamped);
  }

  const width = container.clientWidth || 160;
  const height = container.clientHeight || 220;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 50);
  camera.position.set(0, 0.3, 4.6);

  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const dir = new THREE.DirectionalLight(0xffffff, 1.3);
  dir.position.set(2.5, 4, 4);
  scene.add(dir);

  const bottleGroup = new THREE.Group();
  scene.add(bottleGroup);

  // Outer transparent bottle body
  const bodyGeo = new THREE.CylinderGeometry(0.68, 0.68, 2.0, 32, 1, false);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe7f2ff,
    roughness: 0.1,
    metalness: 0.05,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, glassMat);
  bottleGroup.add(bodyMesh);

  // Bottle neck + cap
  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.36, 24), glassMat);
  neckMesh.position.y = 1.15;
  bottleGroup.add(neckMesh);

  const capMat = new THREE.MeshStandardMaterial({ color: 0x006398, roughness: 0.35 });
  const capMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.24, 24), capMat);
  capMesh.position.y = 1.42;
  bottleGroup.add(capMesh);

  // Dynamic Water Cylinder
  const maxWaterHeight = 1.85;
  const waterGeo = new THREE.CylinderGeometry(0.61, 0.61, 1.0, 28);
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    roughness: 0.15,
    metalness: 0.05,
    transparent: true,
    opacity: 0.82,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  bottleGroup.add(waterMesh);

  // Subtle bubbles
  const bubbleMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 });
  const bubbles = Array.from({ length: 6 }).map((_, i) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.035 + (i % 2) * 0.015, 10, 10), bubbleMat);
    b.position.set((Math.sin(i * 2.1) * 0.35), -0.7 + i * 0.2, Math.cos(i * 1.7) * 0.35);
    bottleGroup.add(b);
    return b;
  });

  let currentRatio = clamped;
  let targetRatio = clamped;

  function applyWaterScale(r) {
    const h = Math.max(0.04, r * maxWaterHeight);
    waterMesh.scale.y = h;
    waterMesh.position.y = -0.94 + h / 2;
    waterMesh.visible = r > 0.005;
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
    const w = container.clientWidth || 160;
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
    applyWaterScale(currentRatio);

    bottleGroup.rotation.y = Math.sin(t * 0.6) * 0.22;

    bubbles.forEach((b, idx) => {
      b.visible = currentRatio > 0.1;
      b.position.y += 0.006 + idx * 0.001;
      const topLimit = -0.94 + Math.max(0.1, currentRatio * maxWaterHeight) - 0.08;
      if (b.position.y > topLimit) {
        b.position.y = -0.88;
      }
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
        <rect x="34" y="${y}" width="52" height="${fillHeight + 16}" fill="#0EA5E9" fill-opacity="0.8" clip-path="url(#bottleClip)"/>
      </svg>
    `;
  };
  render(initialRatio);
  return {
    updateLevel(newRatio) {
      render(newRatio);
    },
    destroy() {},
  };
}
