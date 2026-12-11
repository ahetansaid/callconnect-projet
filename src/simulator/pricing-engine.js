import { getCity, getDistance } from '../data/distances.js';
import { goodsTypes, pricing, vehicles } from '../data/pricing.js';

function roundAmount(amount) {
  return Math.round(amount / pricing.roundingUnit) * pricing.roundingUnit;
}

export function recommendVehicle(weight, goodsType) {
  const goods = goodsTypes.find((item) => item.id === goodsType);
  return vehicles
    .filter((vehicle) => !goods?.refrigerated || vehicle.refrigerated)
    .slice()
    .sort((left, right) => left.capacity - right.capacity)
    .find((vehicle) => vehicle.capacity >= weight) ?? vehicles
      .filter((vehicle) => !goods?.refrigerated || vehicle.refrigerated)
      .slice()
      .sort((left, right) => right.capacity - left.capacity)[0];
}

export function calculateEstimate(input) {
  const { origin, destination, vehicleId, goodsType, options = {} } = input;
  const weight = Number(input.weight);

  if (origin === destination) return { ok: false, error: 'Choisissez deux villes différentes.', field: 'route' };
  if (!Number.isFinite(weight) || weight <= 0) return { ok: false, error: 'Indiquez un poids valide supérieur à zéro.', field: 'weight' };
  if (weight > pricing.maxWeight) return { ok: false, error: `Charge supérieure à ${pricing.maxWeight} t : demandez un devis spécifique.`, field: 'weight' };

  const goods = goodsTypes.find((item) => item.id === goodsType);
  if (!goods) return { ok: false, error: 'Choisissez la nature de la marchandise.', field: 'goods' };

  const vehicle = vehicleId === 'recommended'
    ? recommendVehicle(weight, goodsType)
    : vehicles.find((item) => item.id === vehicleId);
  if (!vehicle) return { ok: false, error: 'Choisissez un véhicule disponible.', field: 'vehicle' };
  if (goods.refrigerated && !vehicle.refrigerated) {
    return {
      ok: false,
      error: 'Un véhicule frigorifique est requis pour les denrées périssables.',
      field: 'vehicle',
      suggestion: recommendVehicle(weight, goodsType),
    };
  }

  const originCity = getCity(origin);
  const destinationCity = getCity(destination);
  if (!originCity || !destinationCity) return { ok: false, error: 'Choisissez une ville proposée dans la liste.', field: 'route' };
  const distanceKm = getDistance(origin, destination);
  const vehicleCount = Math.ceil(weight / vehicle.capacity);
  const transport = roundAmount((vehicle.baseFee + distanceKm * vehicle.perKm) * goods.coefficient * vehicleCount);
  const lines = [{ label: `Transport (${distanceKm} km × ${vehicleCount} véhicule${vehicleCount > 1 ? 's' : ''})`, amount: transport }];
  let subtotal = transport;

  if (options.assistedLoading) {
    const amount = pricing.options.assistedLoading.amount;
    lines.push({ label: pricing.options.assistedLoading.label, amount });
    subtotal += amount;
  }
  if (originCity.country !== 'Bénin' || destinationCity.country !== 'Bénin') {
    lines.push({ label: 'Passage de frontière', amount: pricing.borderFee });
    subtotal += pricing.borderFee;
  }

  const insurance = options.insurance ? roundAmount(subtotal * pricing.options.insurance.rate) : 0;
  const express = options.express ? roundAmount(subtotal * pricing.options.express.rate) : 0;
  if (insurance) lines.push({ label: 'Assurance marchandise', amount: insurance });
  if (express) lines.push({ label: 'Livraison express', amount: express });
  const total = subtotal + insurance + express;
  const days = Math.ceil(distanceKm / (pricing.averageSpeedKmh * pricing.drivingHoursPerDay)) + 1;
  const margin = pricing.estimateMargin;

  return {
    ok: true,
    distanceKm,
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
    estimatedDays: days,
    warnings: ['Estimation indicative : le devis final dépend du chargement, de l’accès et des conditions de route.'],
  };
}
