import * as THREE from 'three';

const canvas = document.getElementById('hero-canvas');
const heroLayer = document.getElementById('hero');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function showFallback() {
  heroLayer?.classList.add('scene-fallback');
}

if (canvas && heroLayer && !reducedMotion) {
  try {
    createHeroScene(canvas, heroLayer);
  } catch (error) {
    showFallback();
    console.warn('The 3D hero is unavailable; using the static background.', error);
  }
} else {
  showFallback();
}

function createHeroScene(canvasElement, layerElement) {
  const compactQuery = window.matchMedia('(max-width: 700px)');
  const precisePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const renderer = new THREE.WebGLRenderer({
    canvas: canvasElement,
    alpha: true,
    antialias: !compactQuery.matches,
    powerPreference: 'high-performance'
  });

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 100);
  const root = new THREE.Group();
  scene.add(root);

  let baseCameraZ = 5.8;
  let baseScale = 1;
  let baseX = 1.55;
  let baseY = 0;
  let elapsed = 0;
  let previousTime = performance.now();
  let frameId = 0;
  let running = false;
  let inView = true;
  let disposed = false;
  let pointerX = 0;
  let pointerY = 0;

  const glowTexture = createGlowTexture();

  const outerGeometry = new THREE.IcosahedronGeometry(1.22, 2);
  const outerMaterial = new THREE.MeshBasicMaterial({
    color: 0x3e8bff,
    wireframe: true,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const outerMesh = new THREE.Mesh(outerGeometry, outerMaterial);
  root.add(outerMesh);

  const vertexGeometry = new THREE.BufferGeometry();
  vertexGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(outerGeometry.attributes.position.array.slice(), 3)
  );
  const vertexMaterial = new THREE.PointsMaterial({
    color: 0x7cc4ff,
    size: 0.105,
    map: glowTexture,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const vertices = new THREE.Points(vertexGeometry, vertexMaterial);
  root.add(vertices);

  const innerGeometry = new THREE.OctahedronGeometry(0.64, 0);
  const innerWireMaterial = new THREE.MeshBasicMaterial({
    color: 0x9bd2ff,
    wireframe: true,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const innerWire = new THREE.Mesh(innerGeometry, innerWireMaterial);
  root.add(innerWire);

  const innerSolidMaterial = new THREE.MeshBasicMaterial({
    color: 0x1554b8,
    transparent: true,
    opacity: 0.18,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const innerSolid = new THREE.Mesh(innerGeometry, innerSolidMaterial);
  root.add(innerSolid);

  const firstOrbit = createOrbit(1.5, 0x3e8bff, 0xb9e2ff, 4, 1.55, 1);
  firstOrbit.mesh.rotation.set(Math.PI / 3, Math.PI / 9, 0);
  root.add(firstOrbit.mesh);

  const secondOrbit = createOrbit(1.72, 0x7cc4ff, 0x3e8bff, 4, 1.25, -1);
  secondOrbit.mesh.rotation.set(-Math.PI / 3.2, -Math.PI / 7, 0);
  root.add(secondOrbit.mesh);

  const pulseGeometry = new THREE.RingGeometry(0.86, 0.88, 64);
  const pulseMaterial = new THREE.MeshBasicMaterial({
    color: 0x3e8bff,
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const pulse = new THREE.Mesh(pulseGeometry, pulseMaterial);
  pulse.rotation.x = Math.PI / 2;
  root.add(pulse);

  const coreGeometry = new THREE.BufferGeometry();
  coreGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3));
  const coreMaterial = new THREE.PointsMaterial({
    color: 0x3e8bff,
    size: 2.7,
    map: glowTexture,
    transparent: true,
    opacity: 0.15,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  root.add(new THREE.Points(coreGeometry, coreMaterial));

  const dustCount = compactQuery.matches ? 42 : 76;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let index = 0; index < dustCount; index += 1) {
    dustPositions[index * 3] = (Math.random() - 0.5) * 7;
    dustPositions[index * 3 + 1] = (Math.random() - 0.5) * 5;
    dustPositions[index * 3 + 2] = (Math.random() - 0.5) * 3.5;
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMaterial = new THREE.PointsMaterial({
    color: 0x7cc4ff,
    size: 0.055,
    map: glowTexture,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const dust = new THREE.Points(dustGeometry, dustMaterial);
  scene.add(dust);

  function createGlowTexture() {
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 64;
    textureCanvas.height = 64;
    const context = textureCanvas.getContext('2d');
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 30);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.25, 'rgba(124, 196, 255, 0.95)');
    gradient.addColorStop(0.65, 'rgba(62, 139, 255, 0.25)');
    gradient.addColorStop(1, 'rgba(62, 139, 255, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(textureCanvas);
  }

  function createOrbit(radius, ringColor, packetColor, packetCount, speed, direction) {
    const geometry = new THREE.TorusGeometry(radius, 0.012, 12, 112);
    const material = new THREE.MeshBasicMaterial({
      color: ringColor,
      transparent: true,
      opacity: 0.46,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geometry, material);

    const positions = new Float32Array(packetCount * 3);
    const packetGeometry = new THREE.BufferGeometry();
    packetGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const packetMaterial = new THREE.PointsMaterial({
      color: packetColor,
      size: 0.17,
      map: glowTexture,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    mesh.add(new THREE.Points(packetGeometry, packetMaterial));

    return { mesh, positions, packetGeometry, packetCount, radius, speed, direction };
  }

  function updateOrbit(orbit, time) {
    for (let index = 0; index < orbit.packetCount; index += 1) {
      const angle = time * orbit.speed * orbit.direction
        + (index * Math.PI * 2) / orbit.packetCount;
      orbit.positions[index * 3] = Math.cos(angle) * orbit.radius;
      orbit.positions[index * 3 + 1] = Math.sin(angle) * orbit.radius;
      orbit.positions[index * 3 + 2] = 0;
    }
    orbit.packetGeometry.attributes.position.needsUpdate = true;
  }

  function updateScene(delta) {
    elapsed += delta;
    const progress = Math.min(1, Math.max(0, window.__heroState?.progress || 0));
    const targetRotationY = pointerX * 0.28 + elapsed * 0.11 + progress * 0.9;
    const targetRotationX = -pointerY * 0.2 + Math.sin(elapsed * 0.35) * 0.055 + progress * 0.18;

    root.rotation.y += (targetRotationY - root.rotation.y) * 0.045;
    root.rotation.x += (targetRotationX - root.rotation.x) * 0.045;
    root.position.set(baseX, baseY + progress * 0.18, 0);
    root.scale.setScalar(baseScale * (1 + progress * 0.05));

    camera.position.z += (baseCameraZ - progress * 0.45 - camera.position.z) * 0.07;

    outerMesh.rotation.y = elapsed * 0.075;
    vertices.rotation.y = outerMesh.rotation.y;
    innerWire.rotation.set(-elapsed * 0.26, -elapsed * 0.36, 0);
    innerSolid.rotation.copy(innerWire.rotation);

    const breathingScale = 1 + Math.sin(elapsed * 2.1) * 0.045;
    innerWire.scale.setScalar(breathingScale);
    innerSolid.scale.setScalar(breathingScale);

    firstOrbit.mesh.rotation.z = elapsed * 0.22;
    secondOrbit.mesh.rotation.z = -elapsed * 0.18;
    updateOrbit(firstOrbit, elapsed);
    updateOrbit(secondOrbit, elapsed);

    const pulseProgress = (elapsed * 0.55) % 1;
    pulse.scale.setScalar(1 + pulseProgress * 0.85);
    pulseMaterial.opacity = 0.2 * (1 - pulseProgress);
    coreMaterial.opacity = 0.14 + Math.sin(elapsed * 2.6) * 0.035;

    dust.rotation.y = elapsed * 0.012;
    dust.rotation.x = Math.sin(elapsed * 0.08) * 0.04;
  }

  function renderFrame(now) {
    if (!running || disposed) return;
    const delta = Math.min((now - previousTime) / 1000, 0.05);
    previousTime = now;
    updateScene(delta);
    renderer.render(scene, camera);
    frameId = requestAnimationFrame(renderFrame);
  }

  function startRendering() {
    if (running || disposed || document.hidden || !inView) return;
    running = true;
    previousTime = performance.now();
    frameId = requestAnimationFrame(renderFrame);
  }

  function stopRendering() {
    running = false;
    cancelAnimationFrame(frameId);
  }

  function syncRendering() {
    if (inView && !document.hidden) startRendering();
    else stopRendering();
  }

  function handleResize() {
    const width = layerElement.clientWidth;
    const height = layerElement.clientHeight;
    if (!width || !height) return;

    const compact = compactQuery.matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    baseCameraZ = compact ? 6.35 : 5.8;
    baseScale = compact ? 0.72 : Math.min(1.08, Math.max(0.88, width / 1440));
    baseX = compact ? 0.75 : Math.min(1.8, Math.max(1.2, width / 950));
    baseY = compact ? 1.05 : 0;
    if (!running) {
      camera.position.z = baseCameraZ;
      updateScene(0);
      renderer.render(scene, camera);
    }
  }

  function handlePointerMove(event) {
    pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
  }

  function handleVisibilityChange() {
    syncRendering();
  }

  function handlePageHide(event) {
    stopRendering();
    if (!event.persisted) dispose();
  }

  function handlePageShow() {
    syncRendering();
  }

  function handleContextLost(event) {
    event.preventDefault();
    stopRendering();
    showFallback();
  }

  const intersectionObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
      syncRendering();
    })
    : null;

  const heroSpacer = document.querySelector('.hero-spacer');
  if (intersectionObserver) intersectionObserver.observe(heroSpacer || layerElement);

  window.addEventListener('resize', handleResize, { passive: true });
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('pagehide', handlePageHide);
  window.addEventListener('pageshow', handlePageShow);
  canvasElement.addEventListener('webglcontextlost', handleContextLost);
  if (precisePointer) document.addEventListener('pointermove', handlePointerMove, { passive: true });

  function dispose() {
    if (disposed) return;
    disposed = true;
    stopRendering();
    intersectionObserver?.disconnect();
    window.removeEventListener('resize', handleResize);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('pagehide', handlePageHide);
    window.removeEventListener('pageshow', handlePageShow);
    canvasElement.removeEventListener('webglcontextlost', handleContextLost);
    document.removeEventListener('pointermove', handlePointerMove);

    const geometries = new Set();
    const materials = new Set();
    scene.traverse((object) => {
      if (object.geometry) geometries.add(object.geometry);
      if (object.material) {
        const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
        objectMaterials.forEach((material) => materials.add(material));
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    glowTexture.dispose();
    renderer.dispose();
  }

  handleResize();
  updateScene(0);
  renderer.render(scene, camera);
  syncRendering();
}
