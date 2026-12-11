import { company } from '../data/company.js';
import { cities } from '../data/distances.js';
import { faq } from '../data/faq.js';
import { goodsTypes, pricing, vehicles } from '../data/pricing.js';
import { services } from '../data/services.js';
import { testimonials } from '../data/testimonials.js';

function renderStats() {
  document.querySelector('#stats-list').innerHTML = company.stats.map(({ value, label }) => `
    <div class="stat"><strong>${value}</strong><span>${label}</span></div>
  `).join('');
}

function renderServices() {
  document.querySelector('#services-list').innerHTML = services.map((service, index) => `
    <article class="service-row">
      <span class="service-row__number" aria-hidden="true">0${index + 1}</span>
      <h3>${service.title}</h3>
      <div>
        <p>${service.description}</p>
        <ul>${service.details.map((detail) => `<li>${detail}</li>`).join('')}</ul>
      </div>
    </article>
  `).join('');
}

function renderFleet() {
  document.querySelector('#fleet-list').innerHTML = vehicles.map((vehicle) => `
    <article class="fleet-item">
      <svg class="fleet-icon" viewBox="0 0 80 46" aria-hidden="true">
        <path d="M5 10h42v25H5zm42 8h16l12 12v5H47z" fill="none" stroke="currentColor" stroke-width="2"/>
        <path d="M51 21h10l8 8H51z" fill="none" stroke="currentColor" stroke-width="2"/>
        <circle cx="20" cy="37" r="5" fill="#f4efe6" stroke="currentColor" stroke-width="2"/>
        <circle cx="60" cy="37" r="5" fill="#f4efe6" stroke="currentColor" stroke-width="2"/>
      </svg>
      <h3>${vehicle.label}</h3>
      <p>${vehicle.use}${vehicle.refrigerated ? ' · caisse frigorifique' : ''}</p>
      <span class="fleet-load">${vehicle.capacity} t</span>
    </article>
  `).join('');
}

function renderOptions() {
  document.querySelector('#origin').innerHTML = cities.map(({ id, name }) => `<option value="${id}">${name}</option>`).join('');
  document.querySelector('#destination').innerHTML = cities.map(({ id, name }) => `<option value="${id}">${name}</option>`).join('');
  document.querySelector('#origin').value = 'cotonou';
  document.querySelector('#destination').value = 'parakou';
  document.querySelector('#vehicle').innerHTML = [
    '<option value="recommended">Recommandé selon le tonnage</option>',
    ...vehicles.map(({ id, label, capacity, refrigerated }) =>
      `<option value="${id}">${label} · ${capacity} t${refrigerated ? ' · frigorifique' : ''}</option>`),
  ].join('');
  document.querySelector('#goods-options').innerHTML = goodsTypes.map((item, index) => `
    <label class="choice">
      <input type="radio" name="goodsType" value="${item.id}" ${index === 0 ? 'checked' : ''} />
      <span>${item.label}</span>
    </label>
  `).join('');
  const { options } = pricing;
  document.querySelector('#service-options').innerHTML = `
    <label class="check-option"><input type="checkbox" name="assistedLoading" /><span>${options.assistedLoading.label}<small>+${options.assistedLoading.amount.toLocaleString('fr-FR')} FCFA</small></span></label>
    <label class="check-option"><input type="checkbox" name="insurance" /><span>${options.insurance.label}<small>+${options.insurance.rate * 100} % du sous-total</small></span></label>
    <label class="check-option"><input type="checkbox" name="express" /><span>${options.express.label}<small>+${options.express.rate * 100} % du sous-total</small></span></label>
  `;
}

function renderCities() {
  const localCities = cities.filter(({ country }) => country === 'Bénin');
  document.querySelector('#city-list').innerHTML = localCities.map(({ name }) => `<li>${name}</li>`).join('');
}

function renderFaq() {
  document.querySelector('#faq-list').innerHTML = faq.map(({ question, answer }) => `
    <details><summary>${question}</summary><p>${answer}</p></details>
  `).join('');
}

function renderTestimonials() {
  document.querySelector('#testimonials-list').innerHTML = testimonials.map(({ quote, name, location }) => `
    <figure class="testimonial">
      <blockquote>« ${quote} »</blockquote>
      <figcaption><strong>${name}</strong>${location}</figcaption>
    </figure>
  `).join('');
}

function renderContact() {
  const phone = document.querySelector('#contact-phone');
  phone.href = `tel:${company.phoneLink}`;
  phone.textContent = company.phone;
  document.querySelector('#contact-address').textContent = company.address;
  document.querySelector('#business-hours').textContent = company.openingHours;
  document.querySelector('#footer-company').textContent = company.name;
  const [first, ...rest] = company.name.split(/\s+/);
  document.querySelectorAll('[data-company-first]').forEach((element) => { element.textContent = first; });
  document.querySelectorAll('[data-company-last]').forEach((element) => { element.textContent = rest.join(' '); });
  document.querySelector('#footer-email').href = `mailto:${company.email}`;
  document.querySelector('#footer-email').textContent = company.email;
  const whatsapp = document.querySelector('#whatsapp-link');
  whatsapp.href = company.whatsapp;
  whatsapp.target = '_blank';
  whatsapp.rel = 'noreferrer';
  whatsapp.setAttribute('aria-label', `Contacter ${company.name} sur WhatsApp`);
}

function addStructuredData() {
  const localBusiness = {
    '@context': 'https://schema.org',
    '@type': 'MovingCompany',
    name: company.name,
    description: 'Transport routier de marchandises au Bénin et vers la sous-région.',
    telephone: company.phone,
    email: company.email,
    url: 'https://turbo-transport-ten.vercel.app/',
    priceRange: 'À partir de 15 000 FCFA',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Quartier Gbégamey, rue fictive de la Poste',
      addressLocality: 'Cotonou',
      addressCountry: 'BJ',
    },
    areaServed: ['Bénin', 'Togo', 'Nigeria', 'Niger', 'Burkina Faso'],
    openingHours: 'Mo-Sa 07:30-18:00',
  };
  const serviceData = services.map(({ title, description }) => ({
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: title,
    description,
    provider: { '@type': 'Organization', name: company.name },
    areaServed: localBusiness.areaServed,
  }));
  const faqData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify([localBusiness, ...serviceData, faqData]);
  document.head.append(script);
}

export function renderContent() {
  renderStats();
  renderServices();
  renderFleet();
  renderOptions();
  renderCities();
  renderFaq();
  renderTestimonials();
  renderContact();
  addStructuredData();
  document.querySelector('#year').textContent = new Date().getFullYear();
}
