import './styles/base.css';
import { renderContent } from './scripts/render-content.js';
import { initNavigation } from './scripts/navigation.js';
import { initReveal } from './scripts/reveal.js';
import { initContactForm } from './scripts/contact-form.js';
import { initSimulator } from './simulator/simulator.js';

renderContent();
initNavigation();
initSimulator();
initContactForm();
initReveal();

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches === false
  && (navigator.hardwareConcurrency ?? 4) > 2) {
  const loadScene = () => import('./three/scene.js').then(({ mountHeroScene }) => mountHeroScene());
  if ('requestIdleCallback' in window) window.requestIdleCallback(loadScene, { timeout: 2500 });
  else window.addEventListener('load', loadScene, { once: true });
}
