import { pricing } from '../data/pricing.js';

export const escapeHtml = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

// Séparateur de milliers français (espace fine insécable) et espace insécable avant la devise.
export const formatNumber = (value) => value.toLocaleString('fr-FR');
export const formatMoney = (amount) => `${formatNumber(Math.round(amount))} ${pricing.currency}`;
