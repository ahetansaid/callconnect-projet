// Orchestration : lit le formulaire, appelle le moteur, délègue l'affichage à ui.js.
import { calculateEstimate } from './pricing-engine.js';
import { quoteSummary, specificQuoteSummary } from './summary.js';
import { clearFieldErrors, revealEstimate, showEstimate, showFieldError } from './ui.js';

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

function requestQuote(text) {
  window.dispatchEvent(new CustomEvent('quote:prefill', { detail: text }));
}

export function initSimulator() {
  const form = document.querySelector('#simulator-form');
  if (!form) return;
  const { origin, destination, vehicle } = form.elements;
  let lastResult = null;

  function estimate({ reveal = true } = {}) {
    clearFieldErrors();
    lastResult = calculateEstimate(readInput(form));
    showEstimate(lastResult);
    if (lastResult.ok) {
      if (reveal) revealEstimate();
    } else {
      showFieldError(lastResult.field, lastResult.error);
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    estimate();
  });

  // Une fois un premier résultat affiché, il suit les changements de champs.
  form.addEventListener('change', (event) => {
    if (!lastResult?.ok || event.target.name === 'weight') return;
    estimate({ reveal: false });
  });

  document.querySelector('#swap-route').addEventListener('click', () => {
    [origin.value, destination.value] = [destination.value, origin.value];
    if (lastResult?.ok) estimate({ reveal: false });
  });

  document.querySelector('#estimate-result').addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const { action } = button.dataset;
    if (action === 'use-vehicle') {
      vehicle.value = button.dataset.vehicle;
      estimate();
    } else if (action === 'request-quote' && lastResult?.ok) {
      requestQuote(quoteSummary(lastResult));
    } else if (action === 'specific-quote' && lastResult?.specificQuote) {
      requestQuote(specificQuoteSummary(lastResult));
    }
  });
}
