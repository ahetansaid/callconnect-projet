// Scène du hero : chargée en différé par main.js, repli SVG si WebGL échoue.
import { DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { createRoad } from './road.js';
import { createTruck, disposeTruck } from './truck.js';

const SPEED = 4.2;            // unités de route par seconde
const MAX_ORBIT = (12 * Math.PI) / 180; // rotation caméra liée au scroll : 12° maximum
const CAMERA_RADIUS = 11;
const CAMERA_BASE_ANGLE = 0.72;

export function mountHeroScene(host) {
  if (!host || !('IntersectionObserver' in window) || !('ResizeObserver' in window)) return;

  let renderer;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: window.devicePixelRatio < 2, powerPreference: 'low-power' });
  } catch {
    return; // l'image SVG reste visible
  }

  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('tabindex', '-1');
  host.append(canvas);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 16 / 11, 0.1, 80);
  scene.add(new HemisphereLight('#f4efe6', '#3a2a1e', 1.6));
  const sun = new DirectionalLight('#fff4e0', 2.4);
  sun.position.set(4, 8, 6);
  scene.add(sun);

  const { road, update: moveRoad, dispose: disposeRoad } = createRoad();
  const { truck, wheels } = createTruck();
  scene.add(road, truck);

  function placeCamera() {
    const progress = Math.min(window.scrollY / Math.max(host.offsetTop + host.offsetHeight, 1), 1);
    const angle = CAMERA_BASE_ANGLE - progress * MAX_ORBIT;
    camera.position.set(Math.sin(angle) * CAMERA_RADIUS, 3.4, Math.cos(angle) * CAMERA_RADIUS);
    camera.lookAt(0.2, 0.9, 0);
  }

  function resize() {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  let visible = false;
  let frame = 0;
  let lastTime = 0;
  let elapsed = 0;

  function render(time) {
    frame = requestAnimationFrame(render);
    const delta = Math.min((time - (lastTime || time)) / 1000, 0.05);
    lastTime = time;
    elapsed += delta;
    moveRoad(delta * SPEED);
    wheels.forEach((wheel) => { wheel.rotation.y -= (delta * SPEED) / 0.38; });
    truck.position.y = Math.sin(elapsed * 9) * 0.012;      // vibration de la route
    truck.rotation.z = Math.sin(elapsed * 1.7) * 0.006;    // léger tangage
    placeCamera();
    renderer.render(scene, camera);
  }

  function start() {
    if (frame || !visible || document.hidden) return;
    lastTime = 0;
    frame = requestAnimationFrame(render);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start(); else stop();
  }, { threshold: 0.05 });
  const resizeObserver = new ResizeObserver(resize);
  const onVisibility = () => (document.hidden ? stop() : start());

  resize();
  placeCamera();
  renderer.render(scene, camera);
  host.classList.add('is-ready');
  intersection.observe(host);
  resizeObserver.observe(host);
  document.addEventListener('visibilitychange', onVisibility);

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    stop();
    host.classList.remove('is-ready');
  });

  // Libération GPU à la fermeture ; on garde la scène si la page part dans le cache de retour arrière.
  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    stop();
    intersection.disconnect();
    resizeObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    disposeRoad();
    disposeTruck(truck);
    renderer.dispose();
  });
}
