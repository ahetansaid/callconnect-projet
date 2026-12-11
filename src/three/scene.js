import * as THREE from 'three';

function box(width, height, depth, color) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({ color, roughness: 0.8 }),
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createTruck() {
  const truck = new THREE.Group();
  const cargo = box(2.35, 1.15, 1.55, '#e9e1d2');
  cargo.position.set(-0.2, 1.35, 0);
  truck.add(cargo);

  const cabin = box(1.05, 0.95, 1.5, '#e8590c');
  cabin.position.set(1.5, 1.25, 0);
  truck.add(cabin);
  const windshield = box(0.06, 0.48, 1.12, '#a9c5c6');
  windshield.position.set(2.04, 1.44, 0);
  truck.add(windshield);

  const chassis = box(3.75, 0.3, 1.25, '#17232c');
  chassis.position.set(0.1, 0.65, 0);
  truck.add(chassis);

  const wheelGeometry = new THREE.CylinderGeometry(0.37, 0.37, 0.18, 12);
  const wheelMaterial = new THREE.MeshStandardMaterial({ color: '#11181d', roughness: 1 });
  const wheels = [];
  for (const x of [-1.15, 1.48]) {
    for (const z of [-0.82, 0.82]) {
      const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x, 0.42, z);
      wheel.castShadow = true;
      truck.add(wheel);
      wheels.push(wheel);
      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.2, 8),
        new THREE.MeshStandardMaterial({ color: '#aeb8b7', metalness: 0.35, roughness: 0.6 }),
      );
      hub.rotation.x = Math.PI / 2;
      hub.position.copy(wheel.position);
      truck.add(hub);
    }
  }
  return { truck, wheels };
}

export function mountHeroScene() {
  const host = document.querySelector('.hero-scene-host');
  const fallback = host?.querySelector('.hero__truck-fallback');
  if (!host || !fallback) return;
  if (!('IntersectionObserver' in window) || !('ResizeObserver' in window)) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return;
  }

  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('tabindex', '-1');
  canvas.className = 'hero-scene';
  host.append(canvas);
  fallback.hidden = true;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = false;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 100);
  camera.position.set(4.6, 3.15, 6.5);
  camera.lookAt(0, 0.9, 0);
  scene.add(new THREE.HemisphereLight('#f4efe6', '#34434b', 2));
  const keyLight = new THREE.DirectionalLight('#ffffff', 2.2);
  keyLight.position.set(3, 7, 5);
  scene.add(keyLight);

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 60),
    new THREE.MeshStandardMaterial({ color: '#263640', roughness: 1 }),
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, -4);
  scene.add(road);

  const dashes = [];
  for (let index = 0; index < 8; index += 1) {
    const dash = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.025, 1.4),
      new THREE.MeshBasicMaterial({ color: '#f4efe6' }),
    );
    dash.position.set(-3.1, 0.03, index * 3 - 14);
    scene.add(dash);
    dashes.push(dash);
  }
  const { truck, wheels } = createTruck();
  scene.add(truck);

  let visible = false;
  let frame = 0;
  let lastTime = 0;
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) frame = requestAnimationFrame(animate);
    else cancelAnimationFrame(frame);
  }, { threshold: 0.05 });
  intersection.observe(host);

  function resize() {
    const { width, height } = host.getBoundingClientRect();
    if (width <= 0 || height <= 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  resize();

  function animate(time) {
    if (!visible || document.hidden) return;
    frame = requestAnimationFrame(animate);
    if (time - lastTime < 33) return;
    lastTime = time;
    const scrollProgress = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1);
    truck.rotation.y = -0.08 + scrollProgress * 0.16;
    truck.position.y = 0.04 * Math.sin(time / 420);
    wheels.forEach((wheel) => { wheel.rotation.z += 0.025; });
    dashes.forEach((dash) => {
      dash.position.z += 0.045;
      if (dash.position.z > 3) dash.position.z -= 24;
    });
    renderer.render(scene, camera);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(frame);
    else if (visible) frame = requestAnimationFrame(animate);
  });
}
