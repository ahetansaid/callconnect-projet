import { HOME_COUNTRY, getCity, getRoute } from '../data/distances.js';
import { goodsTypes, pricing, vehicles } from '../data/pricing.js';

function roundAmount(amount) {
  return Math.round(amount / pricing.roundingUnit) * pricing.roundingUnit;
}

function compatibleVehicles(goodsType) {
  const goods = goodsTypes.find((item) => item.id === goodsType);
  // Périssables : frigorifique uniquement. Autres marchandises : on ne mobilise pas un frigorifique.
  return vehicles.filter((vehicle) => Boolean(vehicle.refrigerated) === Boolean(goods?.refrigerated));
}

// Plus petit véhicule compatible qui porte la charge en un seul voyage,
// sinon le plus gros véhicule compatible (plusieurs rotations).
export function recommendVehicle(weight, goodsType) {
  const candidates = compatibleVehicles(goodsType).sort((left, right) => left.capacity - right.capacity);
  return candidates.find((vehicle) => vehicle.capacity >= weight) ?? candidates[candidates.length - 1];
}

function parseWeight(value) {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string' || value.trim() === '') return Number.NaN;
  return Number(value.trim().replace(',', '.'));
}

export function calculateEstimate(input) {
  const { origin, destination, vehicleId, goodsType, options = {} } = input;
  const weight = parseWeight(input.weight);

  const originCity = getCity(origin);
  const destinationCity = getCity(destination);
  if (!originCity || !destinationCity) return { ok: false, error: 'Choisissez une ville proposée dans la liste.', field: 'route' };
  if (origin === destination) return { ok: false, error: 'Choisissez deux villes différentes.', field: 'route' };
  if (!Number.isFinite(weight) || weight <= 0) return { ok: false, error: 'Indiquez un poids valide, supérieur à zéro (exemple : 7,5).', field: 'weight' };
  if (weight > pricing.maxWeight) {
    return {
      ok: false,
      error: `Charge supérieure à ${pricing.maxWeight} t : ce volume demande un devis spécifique.`,
      field: 'weight',
      specificQuote: true,
      origin: originCity,
      destination: destinationCity,
      weight,
    };
  }

  const goods = goodsTypes.find((item) => item.id === goodsType);
  if (!goods) return { ok: false, error: 'Choisissez la nature de la marchandise.', field: 'goods' };

  const vehicle = vehicleId === 'recommended' || !vehicleId
    ? recommendVehicle(weight, goodsType)
    : vehicles.find((item) => item.id === vehicleId);
  if (!vehicle) return { ok: false, error: 'Choisissez un véhicule de la liste.', field: 'vehicle' };
  if (goods.refrigerated && !vehicle.refrigerated) {
    return {
      ok: false,
      error: 'Un véhicule frigorifique est requis pour les denrées périssables.',
      field: 'vehicle',
      suggestion: recommendVehicle(weight, goodsType),
    };
  }

  const { distanceKm, stops } = getRoute(origin, destination);
  const vehicleCount = Math.ceil(weight / vehicle.capacity);
  const transport = roundAmount((vehicle.baseFee + distanceKm * vehicle.perKm) * goods.coefficient * vehicleCount);
  const lines = [{
    id: 'transport',
    label: `Transport · ${vehicle.label} × ${vehicleCount}`,
    amount: transport,
    formula: { baseFee: vehicle.baseFee, distanceKm, perKm: vehicle.perKm, coefficient: goods.coefficient, vehicleCount },
  }];
  let subtotal = transport;

  if (options.assistedLoading) {
    const { amount, label } = pricing.options.assistedLoading;
    lines.push({ id: 'assistedLoading', label, amount });
    subtotal += amount;
  }
  const crossesBorder = originCity.country !== HOME_COUNTRY || destinationCity.country !== HOME_COUNTRY;
  if (crossesBorder) {
    lines.push({ id: 'border', label: 'Passage de frontière', amount: pricing.borderFee });
    subtotal += pricing.borderFee;
  }

  const insurance = options.insurance ? roundAmount(subtotal * pricing.options.insurance.rate) : 0;
  const express = options.express ? roundAmount(subtotal * pricing.options.express.rate) : 0;
  if (insurance) lines.push({ id: 'insurance', label: `${pricing.options.insurance.label} (${pricing.options.insurance.rate * 100} %)`, amount: insurance });
  if (express) lines.push({ id: 'express', label: `${pricing.options.express.label} (+${pricing.options.express.rate * 100} %)`, amount: express });

  const total = subtotal + insurance + express;
  const drivingDays = Math.ceil(distanceKm / (pricing.averageSpeedKmh * pricing.drivingHoursPerDay));
  const margin = pricing.estimateMargin;
  const warnings = [];
  if (vehicleId === 'recommended' || !vehicleId) warnings.push(`Véhicule retenu selon le tonnage : ${vehicle.label}.`);
  if (vehicleCount > 1) warnings.push(`${weight} t dépassent la charge utile du véhicule (${vehicle.capacity} t) : ${vehicleCount} véhicules sont prévus.`);
  if (stops.length > 2) warnings.push(`Distance calculée via ${getCity(stops[1]).name}.`);

  return {
    ok: true,
    distanceKm,
    stops: stops.map(getCity),
    crossesBorder,
    vehicle,
    vehicleCount,
    goods,
    weight,
    origin: originCity,
    destination: destinationCity,
    lines,
    subtotal,
    total,
    min: roundAmount(total * (1 - margin)),
    max: roundAmount(total * (1 + margin)),
    estimatedDays: drivingDays + pricing.preparationDays,
    warnings,
  };
}
