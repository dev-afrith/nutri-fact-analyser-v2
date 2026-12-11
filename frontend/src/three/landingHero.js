import { prefersReducedMotion } from '../utils/a11y.js';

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

  const width = container.clientWidth || 480;
  const height = container.clientHeight || 380;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
  camera.position.set(0, 0.2, 6.2);

  // Studio-grade botanical lighting
  const ambient = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.45);
  keyLight.position.set(4, 6, 5);
  keyLight.castShadow = true;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x68dba9, 0.7);
  rimLight.position.set(-4, -2, -3);
  scene.add(rimLight);

  const group = new THREE.Group();
  scene.add(group);

  // 1. Emerald Apple / Produce Sphere
  const appleGroup = new THREE.Group();
  const appleGeo = new THREE.SphereGeometry(0.85, 36, 36);
  appleGeo.scale(1, 0.92, 1);
  const appleMat = new THREE.MeshStandardMaterial({
    color: 0x00875a,
    roughness: 0.28,
    metalness: 0.05,
  });
  const appleMesh = new THREE.Mesh(appleGeo, appleMat);
  appleMesh.castShadow = true;
  appleGroup.add(appleMesh);

  const stemGeo = new THREE.CylinderGeometry(0.04, 0.06, 0.35, 12);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.8 });
  const stem = new THREE.Mesh(stemGeo, stemMat);
  stem.position.set(0, 0.86, 0);
  stem.rotation.z = -0.15;
  appleGroup.add(stem);

  const leafGeo = new THREE.SphereGeometry(0.24, 16, 16);
  leafGeo.scale(1.5, 0.25, 0.7);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x68dba9, roughness: 0.4 });
  const leaf = new THREE.Mesh(leafGeo, leafMat);
  leaf.position.set(0.22, 0.92, 0.05);
  leaf.rotation.z = 0.45;
  appleGroup.add(leaf);
  appleGroup.position.set(-1.1, 0.35, 0.3);
  group.add(appleGroup);

  // 2. Citrus / Calories Orange
  const citrusGeo = new THREE.SphereGeometry(0.68, 32, 32);
  const citrusMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    roughness: 0.42,
    metalness: 0.04,
  });
  const citrusMesh = new THREE.Mesh(citrusGeo, citrusMat);
  citrusMesh.position.set(1.25, -0.3, 0.5);
  citrusMesh.castShadow = true;
  group.add(citrusMesh);

  // 3. Violet Berry Cluster
  const berryMat = new THREE.MeshStandardMaterial({
    color: 0x712ae2,
    roughness: 0.25,
    metalness: 0.08,
  });
  const berryPositions = [
    [0.2, 1.15, -0.4],
    [0.52, 0.95, -0.25],
    [0.12, 0.82, -0.15],
  ];
  const berries = berryPositions.map(([x, y, z]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), berryMat);
    b.position.set(x, y, z);
    group.add(b);
    return b;
  });

  // 4. Ocean Blue Hydration Droplet
  const dropGeo = new THREE.SphereGeometry(0.42, 28, 28);
  const dropMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.08,
    metalness: 0.0,
    transmission: 0.65,
    transparent: true,
    opacity: 0.88,
  });
  const dropMesh = new THREE.Mesh(dropGeo, dropMat);
  dropMesh.position.set(-0.2, -1.05, 0.8);
  group.add(dropMesh);

  // Pointer parallax
  let targetX = 0;
  let targetY = 0;
  const onPointerMove = (e) => {
    const rect = container.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetX = nx * 0.35;
    targetY = -ny * 0.25;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  // Resize
  const onResize = () => {
    const w = container.clientWidth || 480;
    const h = container.clientHeight || 380;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  // Pause when off-screen or tab hidden
  let isVisible = true;
  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.05 }
  );
  observer.observe(container);

  const onVisibilityChange = () => {
    if (document.hidden) isVisible = false;
    else isVisible = true;
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  let animId = 0;
  const clock = new THREE.Clock();

  function animate() {
    animId = requestAnimationFrame(animate);
    if (!isVisible) return;

    const t = clock.getElapsedTime();
    appleGroup.position.y = 0.35 + Math.sin(t * 1.1) * 0.14;
    appleGroup.rotation.y = t * 0.35;

    citrusMesh.position.y = -0.3 + Math.cos(t * 1.3) * 0.14;
    citrusMesh.rotation.y = -t * 0.3;

    dropMesh.position.y = -1.05 + Math.sin(t * 1.6 + 1.2) * 0.12;
    berries.forEach((b, i) => {
      b.position.y += Math.sin(t * 1.5 + i) * 0.0012;
    });

    group.rotation.y += (targetX - group.rotation.y) * 0.05;
    group.rotation.x += (targetY - group.rotation.x) * 0.05;

    renderer.render(scene, camera);
  }
  animate();

  return () => {
    cancelAnimationFrame(animId);
    observer.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibilityChange);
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
    <div class="w-full h-full min-h-[300px] rounded-xl bg-gradient-to-br from-light-primary-container via-light-secondary-container to-light-tertiary-container dark:from-dark-primary-container dark:via-dark-secondary-container dark:to-dark-tertiary-container flex items-center justify-center p-8 shadow-ambient">
      <div class="text-center space-y-3">
        <div class="w-24 h-24 mx-auto rounded-full bg-light-primary/15 dark:bg-dark-primary/20 flex items-center justify-center">
          <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#006948" stroke-width="1.8">
            <path d="M12 7C9.5 7 7.5 9.2 7.5 11.8C7.5 14.8 10 17 12 17C14 17 16.5 14.8 16.5 11.8C16.5 9.2 14.5 7 12 7Z" fill="#006948" fill-opacity="0.2"/>
            <path d="M12 7c0-2 1.5-3.5 3.5-4"/>
          </svg>
        </div>
        <p class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">Botanical Nutrition Intelligence</p>
      </div>
    </div>
  `;
}
