// Distances routières approximatives en kilomètres, à valider avant tout devis ferme.
// lat / lon : coordonnées approximatives, utilisées uniquement pour les cartes schématiques.
export const PIVOT_CITY = 'cotonou';
export const HOME_COUNTRY = 'Bénin';

export const cities = [
  { id: 'cotonou', name: 'Cotonou', country: 'Bénin', lat: 6.37, lon: 2.43 },
  { id: 'porto-novo', name: 'Porto-Novo', country: 'Bénin', lat: 6.5, lon: 2.62 },
  { id: 'abomey-calavi', name: 'Abomey-Calavi', country: 'Bénin', lat: 6.45, lon: 2.35 },
  { id: 'ouidah', name: 'Ouidah', country: 'Bénin', lat: 6.36, lon: 2.08 },
  { id: 'bohicon', name: 'Bohicon', country: 'Bénin', lat: 7.18, lon: 2.07 },
  { id: 'dassa-zoume', name: 'Dassa-Zoumè', country: 'Bénin', lat: 7.75, lon: 2.18 },
  { id: 'parakou', name: 'Parakou', country: 'Bénin', lat: 9.34, lon: 2.63 },
  { id: 'natitingou', name: 'Natitingou', country: 'Bénin', lat: 10.3, lon: 1.38 },
  { id: 'djougou', name: 'Djougou', country: 'Bénin', lat: 9.71, lon: 1.67 },
  { id: 'malanville', name: 'Malanville', country: 'Bénin', lat: 11.87, lon: 3.39 },
  { id: 'lome', name: 'Lomé', country: 'Togo', lat: 6.13, lon: 1.22 },
  { id: 'lagos', name: 'Lagos', country: 'Nigeria', lat: 6.45, lon: 3.39 },
  { id: 'niamey', name: 'Niamey', country: 'Niger', lat: 13.51, lon: 2.11 },
  { id: 'ouagadougou', name: 'Ouagadougou', country: 'Burkina Faso', lat: 12.37, lon: -1.52 },
];

const directDistances = {
  'abomey-calavi|cotonou': 18,
  'cotonou|ouidah': 42,
  'cotonou|porto-novo': 32,
  'bohicon|cotonou': 125,
  'cotonou|dassa-zoume': 218,
  'cotonou|parakou': 415,
  'cotonou|natitingou': 624,
  'cotonou|djougou': 451,
  'cotonou|malanville': 745,
  'cotonou|lome': 160,
  'cotonou|lagos': 115,
  'cotonou|niamey': 1030,
  'cotonou|ouagadougou': 1030,
  'bohicon|porto-novo': 105,
  'bohicon|parakou': 290,
  'natitingou|parakou': 209,
  'malanville|parakou': 325,
};

// Axes routiers dessinés sur la carte des zones (tracé schématique).
export const roadAxes = [
  ['cotonou', 'bohicon', 'dassa-zoume', 'parakou', 'malanville'],
  ['parakou', 'djougou', 'natitingou'],
  ['ouidah', 'abomey-calavi', 'cotonou', 'porto-novo'],
];

// Corridors sous-régionaux : point de sortie du Bénin → ville étrangère.
export const corridorAxes = [
  ['cotonou', 'lome'],
  ['porto-novo', 'lagos'],
  ['malanville', 'niamey'],
  ['natitingou', 'ouagadougou'],
];

function routeKey(origin, destination) {
  return [origin, destination].sort().join('|');
}

// Renvoie la distance et les étapes : liaison directe, sinon passage par la ville pivot.
export function getRoute(origin, destination) {
  if (origin === destination) return { distanceKm: 0, stops: [origin] };
  const direct = directDistances[routeKey(origin, destination)];
  if (direct !== undefined) return { distanceKm: direct, stops: [origin, destination] };

  const originToPivot = directDistances[routeKey(origin, PIVOT_CITY)];
  const destinationToPivot = directDistances[routeKey(destination, PIVOT_CITY)];
  if (originToPivot === undefined || destinationToPivot === undefined) {
    throw new Error(`Distance indisponible pour ${origin} → ${destination}.`);
  }
  return { distanceKm: originToPivot + destinationToPivot, stops: [origin, PIVOT_CITY, destination] };
}

export function getDistance(origin, destination) {
  return getRoute(origin, destination).distanceKm;
}

export function getCity(cityId) {
  return cities.find(({ id }) => id === cityId);
}
