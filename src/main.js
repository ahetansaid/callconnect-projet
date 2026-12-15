import './styles/main.css';
import { initNavigation } from './scripts/navigation.js';
import { initReveal } from './scripts/reveal.js';
import { initContactForm } from './scripts/contact-form.js';
import { initSimulator } from './simulator/simulator.js';

initNavigation();
initSimulator();
initContactForm();
initReveal();

// Scène 3D : l'illustration SVG s'affiche d'abord. La bibliothèque (≈ 120 Ko gzip) n'est
// téléchargée qu'à la première interaction, et seulement si l'appareil a un vrai GPU.
const SLOW_CONNECTIONS = ['slow-2g', '2g'];
const SOFTWARE_RENDERERS = /swiftshader|llvmpipe|software|basic render/i;

function canRunScene() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if ((navigator.hardwareConcurrency ?? 4) <= 2) return false;
  if (navigator.deviceMemory !== undefined && navigator.deviceMemory < 2) return false;
  if (navigator.connection?.saveData || SLOW_CONNECTIONS.includes(navigator.connection?.effectiveType)) return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    if (!gl) return false;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !SOFTWARE_RENDERERS.test(renderer); // rendu par le processeur : trop coûteux
  } catch {
    return false;
  }
}

function loadScene() {
  import('./three/scene.js')
    .then(({ mountHeroScene }) => mountHeroScene(document.querySelector('.hero-scene-host')))
    .catch(() => { /* repli SVG déjà affiché */ });
}

const INTERACTIONS = ['pointermove', 'pointerdown', 'scroll', 'keydown', 'wheel', 'touchstart'];
function loadOnFirstInteraction() {
  const trigger = () => {
    INTERACTIONS.forEach((type) => window.removeEventListener(type, trigger));
    if (canRunScene()) loadScene();
  };
  INTERACTIONS.forEach((type) => window.addEventListener(type, trigger, { once: true, passive: true }));
}

if (document.readyState === 'complete') loadOnFirstInteraction();
else window.addEventListener('load', loadOnFirstInteraction, { once: true });
