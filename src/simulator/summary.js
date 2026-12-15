// Textes lisibles tirés d'un résultat de calcul (sans DOM) : récapitulatif transmis au formulaire de contact.
import { formatMoney } from '../scripts/format.js';

const routeLabel = (stops) => stops.map(({ name }) => name).join(' → ');

export function quoteSummary(result) {
  const optionLines = result.lines.filter(({ id }) => !['transport', 'border'].includes(id)).map(({ label }) => label);
  return [
    'Demande de devis (simulation faite sur le site)',
    `Trajet : ${result.origin.name} → ${result.destination.name}, environ ${result.distanceKm} km${result.stops.length > 2 ? ` (via ${routeLabel(result.stops.slice(1, -1))})` : ''}`,
    `Marchandise : ${String(result.weight).replace('.', ',')} t, ${result.goods.label.toLowerCase()}`,
    `Véhicule : ${result.vehicle.label} × ${result.vehicleCount}`,
    `Options : ${optionLines.length ? optionLines.join(', ') : 'aucune'}`,
    `Estimation indicative : ${formatMoney(result.min)} à ${formatMoney(result.max)}`,
    `Délai estimé : ${result.estimatedDays} jours`,
    'Date d’enlèvement souhaitée : ',
  ].join('\n');
}

export function specificQuoteSummary(result) {
  return [
    'Demande de devis spécifique (charge lourde)',
    `Trajet : ${result.origin.name} → ${result.destination.name}`,
    `Poids annoncé : ${String(result.weight).replace('.', ',')} t`,
    'Nature de la marchandise : ',
    'Date d’enlèvement souhaitée : ',
  ].join('\n');
}
