// Un seul moment d'apparition, échelonné : les étapes de la méthode et les lignes de la flotte.
// Sans JS ou en mouvement réduit, le contenu reste affiché normalement.
const GROUPS = ['.process-list li', '.fleet-table tbody tr'];

export function initReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  GROUPS.forEach((selector) => {
    document.querySelectorAll(selector).forEach((item, index) => {
      if (item.getBoundingClientRect().top < window.innerHeight) return; // déjà à l'écran : pas de clignotement
      item.style.setProperty('--reveal-index', String(index));
      item.classList.add('reveal');
      observer.observe(item);
    });
  });
}
