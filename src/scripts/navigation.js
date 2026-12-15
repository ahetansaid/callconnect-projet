// Menu mobile accessible, en-tête réduit au scroll, lien actif, barre de devis mobile.
const DESKTOP_QUERY = window.matchMedia('(min-width: 1024px)');

export function initNavigation() {
  const header = document.querySelector('.site-header');
  const menuButton = header.querySelector('.menu-toggle');
  const nav = header.querySelector('#primary-nav');
  const links = [...nav.querySelectorAll('a[href^="#"]')];

  function setMenu(open, { restoreFocus = false } = {}) {
    menuButton.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    if (!open && restoreFocus) menuButton.focus();
  }

  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  links.forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false, { restoreFocus: true });
  });
  document.addEventListener('click', (event) => {
    if (nav.classList.contains('is-open') && !header.contains(event.target)) setMenu(false);
  });
  DESKTOP_QUERY.addEventListener('change', () => setMenu(false));

  // En-tête : transparent sur le hero, opaque ensuite.
  const hero = document.querySelector('#accueil');
  new IntersectionObserver(([entry]) => {
    header.classList.toggle('is-scrolled', !entry.isIntersecting);
  }, { rootMargin: '-72px 0px 0px 0px' }).observe(hero);

  // Lien actif selon la section au centre de l'écran.
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
      links.forEach((link) => {
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.map((link) => document.querySelector(link.hash)).filter(Boolean).forEach((section) => sectionObserver.observe(section));

  // Barre « Demander un devis » mobile : masquée quand le formulaire est à l'écran.
  const mobileQuote = document.querySelector('.mobile-quote');
  const contact = document.querySelector('#contact');
  if (mobileQuote && contact) {
    new IntersectionObserver(([entry]) => {
      mobileQuote.classList.toggle('is-hidden', entry.isIntersecting);
    }, { threshold: 0.15 }).observe(contact);
  }
}
