import { calculateEstimate } from './pricing-engine.js';
import { clearFieldErrors, showEstimate, showFieldError } from './ui.js';

function readInput(form) {
  const data = new FormData(form);
  return {
    origin: data.get('origin'),
    destination: data.get('destination'),
    weight: data.get('weight'),
    vehicleId: data.get('vehicle'),
    goodsType: data.get('goodsType'),
    options: {
      assistedLoading: data.has('assistedLoading'),
      insurance: data.has('insurance'),
      express: data.has('express'),
    },
  };
}

export function initSimulator() {
  const form = document.querySelector('#simulator-form');
  const origin = form.elements.namedItem('origin');
  const destination = form.elements.namedItem('destination');
  const vehicle = form.elements.namedItem('vehicle');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearFieldErrors();
    const result = calculateEstimate(readInput(form));
    showEstimate(result);
    if (!result.ok) showFieldError(result.field, result.error);
  });

  document.querySelector('#swap-route').addEventListener('click', () => {
    [origin.value, destination.value] = [destination.value, origin.value];
  });

  document.querySelector('#estimate-result').addEventListener('click', (event) => {
    const suggestion = event.target.closest('[data-suggest-vehicle]');
    if (suggestion) {
      vehicle.value = suggestion.dataset.suggestVehicle;
      form.requestSubmit();
      return;
    }

    const request = event.target.closest('.estimate-request');
    if (!request) return;
    const summary = decodeURIComponent(request.dataset.summary);
    window.dispatchEvent(new CustomEvent('quote:prefill', { detail: summary }));
  });
}
