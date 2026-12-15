// Gabarits HTML purs (aucun accès au DOM), exécutés au build par le plugin Vite (vite.config.js).
// Dans index.html, chaque jeton {{ nom }} est remplacé par templates[nom]().
import { company, formatAddress, whatsappUrl } from '../data/company.js';
import { HOME_COUNTRY, PIVOT_CITY, cities, getDistance } from '../data/distances.js';
import { faq } from '../data/faq.js';
import { goodsTypes, pricing, vehicles } from '../data/pricing.js';
import { services } from '../data/services.js';
import { testimonials } from '../data/testimonials.js';
import { calculateEstimate } from '../simulator/pricing-engine.js';
import { escapeHtml, formatMoney, formatNumber } from './format.js';
import { zonesMapTemplate } from './map-templates.js';
import { vehicleIcon } from './vehicle-icons.js';

// Carte du hero : un vrai résultat du moteur de calcul, recalculé à chaque build avec les tarifs en vigueur.
const HERO_EXAMPLE = { origin: PIVOT_CITY, destination: 'parakou', vehicleId: 'truck10', weight: 8, goodsType: 'general', options: {} };

function heroQuote() {
  const result = calculateEstimate(HERO_EXAMPLE);
  if (!result.ok) throw new Error(`Exemple du hero invalide : ${result.error}`);
  return `
            <div class="hero-quote" role="group" aria-labelledby="hero-quote-title">
              <p class="hero-quote__label" id="hero-quote-title">Exemple de trajet estimé</p>
              <p class="hero-quote__route">${escapeHtml(result.origin.name)} <span class="icon icon--arrow" aria-hidden="true"></span><span class="visually-hidden">vers</span> ${escapeHtml(result.destination.name)}</p>
              <p class="hero-quote__meta">${formatNumber(result.weight)} t · ${escapeHtml(result.vehicle.label)} · ${result.distanceKm} km · ${result.estimatedDays} jours</p>
              <p class="hero-quote__price">${formatMoney(result.min)} – ${formatMoney(result.max)}</p>
              <a class="hero-quote__link" href="#simulateur">Estimer mon trajet <span class="icon icon--arrow" aria-hidden="true"></span></a>
            </div>`;
}

function stats() {
  return company.stats.map(({ value, label }) => `
          <div class="stat"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('');
}

function servicesList() {
  return services.map((service, index) => `
          <article class="service-row${index === 0 ? ' service-row--featured' : ''}">
            <h3>${escapeHtml(service.title)}</h3>
            <div class="service-row__body">
              <p>${escapeHtml(service.description)}</p>
              <ul>${service.details.map((detail) => `<li>${escapeHtml(detail)}</li>`).join('')}</ul>
            </div>
          </article>`).join('');
}

function fleetTable() {
  const rows = vehicles.map((vehicle) => `
              <tr>
                <th scope="row"><span class="fleet-name">${vehicleIcon(vehicle.silhouette)}<span>${escapeHtml(vehicle.label)}</span></span></th>
                <td data-label="Charge utile"><strong>${formatNumber(vehicle.capacity)}\u00a0t</strong></td>
                <td data-label="Volume utile">${vehicle.volume}\u00a0m³</td>
                <td data-label="Usages">${escapeHtml(vehicle.use)}</td>
              </tr>`).join('');
  return `
          <table class="fleet-table">
            <caption class="visually-hidden">Véhicules disponibles : charge utile, volume utile et usages</caption>
            <thead><tr><th scope="col">Véhicule</th><th scope="col">Charge utile</th><th scope="col">Volume utile</th><th scope="col">Usages</th></tr></thead>
            <tbody>${rows}
            </tbody>
          </table>`;
}

const cityOptions = (selected) => cities.map(({ id, name, country }) => `<option value="${id}"${id === selected ? ' selected' : ''}>${escapeHtml(name)}${country === HOME_COUNTRY ? '' : ` (${escapeHtml(country)})`}</option>`).join('');

function vehicleOptions() {
  return [
    '<option value="recommended" selected>Recommandé selon le tonnage</option>',
    ...vehicles.map(({ id, label, capacity }) => `<option value="${id}">${escapeHtml(label)} · ${formatNumber(capacity)} t</option>`),
  ].join('');
}

function goodsOptions() {
  return goodsTypes.map((item, index) => `
                  <label class="choice"><input type="radio" name="goodsType" value="${item.id}"${index === 0 ? ' checked' : ''} /><span>${escapeHtml(item.label)}</span></label>`).join('');
}

function serviceOptions() {
  const { assistedLoading, insurance, express } = pricing.options;
  return [
    ['assistedLoading', assistedLoading.label, `+${formatMoney(assistedLoading.amount)}`],
    ['insurance', insurance.label, `+${insurance.rate * 100}\u00a0% du sous-total`],
    ['express', express.label, `+${express.rate * 100}\u00a0% du sous-total`],
  ].map(([name, label, cost]) => `
                  <label class="check-option"><input type="checkbox" name="${name}" /><span>${escapeHtml(label)}<small>${cost}</small></span></label>`).join('');
}

function cityList() {
  return cities.filter(({ country }) => country === HOME_COUNTRY).map(({ id, name }) => `
              <li><span>${escapeHtml(name)}</span><small>${id === PIVOT_CITY ? 'base' : `${getDistance(PIVOT_CITY, id)}\u00a0km`}</small></li>`).join('');
}

function corridorList() {
  return cities.filter(({ country }) => country !== HOME_COUNTRY).map(({ id, name, country }) => `
            <li><strong>${escapeHtml(name)}</strong><span>${escapeHtml(country)} · ${getDistance(PIVOT_CITY, id)}\u00a0km</span></li>`).join('');
}

function testimonialsList() {
  return testimonials.map(({ quote, name, location }) => `
          <figure class="testimonial">
            <blockquote><p>${escapeHtml(quote)}</p></blockquote>
            <figcaption><strong>${escapeHtml(name)}</strong>${escapeHtml(location)}</figcaption>
          </figure>`).join('');
}

function faqList() {
  return faq.map(({ question, answer }) => `
            <details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join('');
}

function structuredData() {
  const business = {
    '@type': 'MovingCompany',
    '@id': `${company.siteUrl}#entreprise`,
    name: company.name,
    description: 'Transport routier de marchandises au Bénin et vers le Togo, le Nigeria, le Niger et le Burkina Faso.',
    url: company.siteUrl,
    image: `${company.siteUrl}images/og-turbo-transport.png`,
    telephone: company.phone,
    email: company.email,
    foundingDate: String(company.foundingYear),
    priceRange: company.priceRange,
    address: {
      '@type': 'PostalAddress',
      streetAddress: company.address.street,
      addressLocality: company.address.city,
      addressCountry: company.address.countryCode,
    },
    areaServed: company.areaServed.map((name) => ({ '@type': 'Country', name })),
    openingHours: company.openingHoursSchema,
  };
  const serviceData = services.map(({ title, description }) => ({
    '@type': 'Service',
    name: title,
    description,
    serviceType: 'Transport routier de marchandises',
    provider: { '@id': business['@id'] },
    areaServed: business.areaServed,
  }));
  const faqData = {
    '@type': 'FAQPage',
    mainEntity: faq.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': [business, ...serviceData, faqData] });
  return `<script type="application/ld+json">${json.replaceAll('<', '\\u003c')}</script>`;
}

export const templates = {
  structuredData,
  heroQuote,
  stats,
  services: servicesList,
  originOptions: () => cityOptions(PIVOT_CITY),
  destinationOptions: () => cityOptions('parakou'),
  vehicleOptions,
  goodsOptions,
  serviceOptions,
  fleet: fleetTable,
  zonesMap: zonesMapTemplate,
  cityList,
  corridorList,
  testimonials: testimonialsList,
  faq: faqList,
  companyName: () => escapeHtml(company.name),
  phone: () => escapeHtml(company.phone),
  telHref: () => `tel:${company.phoneLink}`,
  address: () => escapeHtml(formatAddress()).replace('\n', '<br />'),
  hours: () => escapeHtml(company.openingHours),
  email: () => escapeHtml(company.email),
  mailHref: () => `mailto:${company.email}`,
  whatsappHref: () => escapeHtml(whatsappUrl('Bonjour, je souhaite un devis de transport.')),
  foundingYear: () => String(company.foundingYear),
  year: () => String(new Date().getFullYear()),
};
