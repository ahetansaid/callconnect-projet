// Affichage du simulateur : DOM uniquement, aucune règle de calcul ici.
import { company } from '../data/company.js';
import { escapeHtml, formatMoney, formatNumber } from '../scripts/format.js';
import { routeMapTemplate } from '../scripts/map-templates.js';

const FIELD_CONTROLS = {
  route: '#origin',
  weight: '#weight',
  vehicle: '#vehicle',
  goods: 'input[name="goodsType"]',
};

function transportDetail({ baseFee, distanceKm, perKm, coefficient, vehicleCount }) {
  return `(forfait ${formatNumber(baseFee)} + ${distanceKm} km × ${formatNumber(perKm)}) × coefficient ${formatNumber(coefficient)} × ${vehicleCount} véhicule${vehicleCount > 1 ? 's' : ''}, arrondi`;
}

function resultTemplate(result) {
  const rows = result.lines.map(({ label, amount, formula }) => `
      <tr><th scope="row">${escapeHtml(label)}${formula ? `<small>${transportDetail(formula)}</small>` : ''}</th><td>${formatMoney(amount)}</td></tr>`).join('');
  const notes = result.warnings.map((warning) => `<li>${escapeHtml(warning)}</li>`).join('');
  return `
    <div class="estimate-head">
      <div>
        <p class="estimate-card__label">Votre estimation</p>
        <h3>${escapeHtml(result.origin.name)} → ${escapeHtml(result.destination.name)}</h3>
        <p class="estimate-range">${formatMoney(result.min)} à ${formatMoney(result.max)}<small>fourchette indicative (±10&nbsp;%)</small></p>
      </div>
      ${routeMapTemplate(result.stops)}
    </div>
    <dl class="estimate-facts">
      <div><dt>Distance</dt><dd>${result.distanceKm}&nbsp;km</dd></div>
      <div><dt>Véhicules</dt><dd>${escapeHtml(result.vehicle.label)} × ${result.vehicleCount}</dd></div>
      <div><dt>Délai estimé</dt><dd>${result.estimatedDays}&nbsp;jours</dd></div>
    </dl>
    <table class="estimate-lines">
      <caption>Détail du calcul</caption>
      <tbody>${rows}
      </tbody>
      <tfoot><tr><th scope="row">Total calculé</th><td>${formatMoney(result.total)}</td></tr></tfoot>
    </table>
    ${notes ? `<ul class="estimate-notes">${notes}</ul>` : ''}
    <div class="estimate-actions">
      <button class="button" type="button" data-action="request-quote">Demander ce devis</button>
      <a class="button button--outline" href="tel:${company.phoneLink}">Appeler</a>
    </div>`;
}

function errorTemplate(result) {
  let action = '';
  if (result.suggestion) {
    action = `<button class="button" type="button" data-action="use-vehicle" data-vehicle="${escapeHtml(result.suggestion.id)}">Choisir le ${escapeHtml(result.suggestion.label.toLowerCase())}</button>`;
  } else if (result.specificQuote) {
    action = '<button class="button" type="button" data-action="specific-quote">Demander un devis spécifique</button>';
  }
  return `
    <div class="estimate-error">
      <p class="estimate-card__label">À corriger</p>
      <p class="estimate-error__title">${escapeHtml(result.error)}</p>
      ${action}
    </div>`;
}

export function showEstimate(result) {
  const empty = document.querySelector('#estimate-empty');
  const output = document.querySelector('#estimate-result');
  empty.hidden = true;
  output.hidden = false;
  output.innerHTML = result.ok ? resultTemplate(result) : errorTemplate(result);
}

// Sur mobile, la carte résultat est sous le formulaire : on l'amène à l'écran.
export function revealEstimate() {
  const card = document.querySelector('#estimate');
  const { top, bottom } = card.getBoundingClientRect();
  if (top >= 0 && bottom <= window.innerHeight) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}

export function showFieldError(field, message) {
  const error = document.querySelector(`#${field}-error`);
  if (error) error.textContent = message;
  const control = document.querySelector(FIELD_CONTROLS[field]);
  if (!control) return;
  control.setAttribute('aria-invalid', 'true');
  control.focus();
}

export function clearFieldErrors() {
  document.querySelectorAll('.simulator-form .field-error').forEach((error) => { error.textContent = ''; });
  document.querySelectorAll('.simulator-form [aria-invalid]').forEach((control) => control.removeAttribute('aria-invalid'));
}
