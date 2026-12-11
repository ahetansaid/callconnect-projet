import { cities } from '../data/distances.js';
import { company } from '../data/company.js';

const money = (amount) => `${Math.round(amount).toLocaleString('fr-FR')} FCFA`;

export function showEstimate(result) {
  const empty = document.querySelector('#estimate-empty');
  const output = document.querySelector('#estimate-result');
  empty.hidden = true;
  output.hidden = false;

  if (!result.ok) {
    const suggestion = result.suggestion
      ? `<button class="button button--outline" type="button" data-suggest-vehicle="${result.suggestion.id}">Choisir ${result.suggestion.label}</button>`
      : '';
    output.innerHTML = `
      <p class="estimate-card__label">À vérifier</p>
      <h3>${result.error}</h3>
      ${suggestion}
    `;
    return;
  }

  const cityNames = new Map(cities.map(({ id, name }) => [id, name]));
  const summary = `${result.origin.name} → ${result.destination.name}\n${result.weight} t de ${result.goods.label}\n${result.vehicle.label} × ${result.vehicleCount}\nEstimation : ${money(result.min)} à ${money(result.max)}\nDistance indicative : ${result.distanceKm} km · Délai estimé : ${result.estimatedDays} jour(s)`;
  output.innerHTML = `
    <p class="estimate-card__label">Votre estimation</p>
    <h3>${cityNames.get(result.origin.id)} → ${cityNames.get(result.destination.id)}</h3>
    <p class="estimate-range">${money(result.min)} – ${money(result.max)}<small>fourchette indicative · ${money(result.total)} au calcul</small></p>
    <div class="estimate-facts">
      <span>${result.distanceKm} km</span><span>${result.vehicle.label} × ${result.vehicleCount}</span><span>${result.estimatedDays} jour(s) estimé(s)</span>
    </div>
    <div class="estimate-lines">${result.lines.map(({ label, amount }) => `
      <div class="estimate-line"><span>${label}</span><strong>${money(amount)}</strong></div>
    `).join('')}</div>
    <div class="estimate-total"><span>Total calculé</span><strong>${money(result.total)}</strong></div>
    <div class="estimate-actions">
      <a class="button estimate-request" href="#contact" data-summary="${encodeURIComponent(summary)}">Demander ce devis ↗</a>
      <a class="button button--outline" href="tel:${company.phoneLink}">Appeler</a>
    </div>
    <p class="estimate-disclaimer estimate-disclaimer--card">${result.warnings[0]}</p>
  `;
}

export function showFieldError(field, message) {
  const error = document.querySelector(`#${field}-error`);
  if (error) error.textContent = message;
  const control = document.querySelector(field === 'route'
    ? '#origin'
    : field === 'goods'
      ? 'input[name="goodsType"]'
      : `#${field}`);
  if (control) {
    control.setAttribute('aria-invalid', 'true');
    control.setAttribute('aria-describedby', `${field}-error`);
    control.focus();
  }
}

export function clearFieldErrors() {
  document.querySelectorAll('.simulator-form .field-error').forEach((error) => { error.textContent = ''; });
  document.querySelectorAll('.simulator-form [aria-invalid="true"]').forEach((field) => {
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
  });
}
