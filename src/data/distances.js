// Distances routières approximatives en kilomètres, à valider avant tout devis ferme.
export const cities = [
  { id: 'cotonou', name: 'Cotonou', country: 'Bénin' },
  { id: 'porto-novo', name: 'Porto-Novo', country: 'Bénin' },
  { id: 'abomey-calavi', name: 'Abomey-Calavi', country: 'Bénin' },
  { id: 'ouidah', name: 'Ouidah', country: 'Bénin' },
  { id: 'bohicon', name: 'Bohicon', country: 'Bénin' },
  { id: 'dassa-zoume', name: 'Dassa-Zoumè', country: 'Bénin' },
  { id: 'parakou', name: 'Parakou', country: 'Bénin' },
  { id: 'natitingou', name: 'Natitingou', country: 'Bénin' },
  { id: 'djougou', name: 'Djougou', country: 'Bénin' },
  { id: 'malanville', name: 'Malanville', country: 'Bénin' },
  { id: 'lome', name: 'Lomé', country: 'Togo' },
  { id: 'lagos', name: 'Lagos', country: 'Nigeria' },
  { id: 'niamey', name: 'Niamey', country: 'Niger' },
  { id: 'ouagadougou', name: 'Ouagadougou', country: 'Burkina Faso' },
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

function routeKey(origin, destination) {
  return [origin, destination].sort().join('|');
}

export function getDistance(origin, destination) {
  if (origin === destination) return 0;
  const direct = directDistances[routeKey(origin, destination)];
  if (direct !== undefined) return direct;

  const originToPivot = directDistances[routeKey(origin, 'cotonou')];
  const destinationToPivot = directDistances[routeKey(destination, 'cotonou')];
  if (originToPivot === undefined || destinationToPivot === undefined) {
    throw new Error(`Distance indisponible pour ${origin} → ${destination}.`);
  }
  return originToPivot + destinationToPivot;
}

export function getCity(cityId) {
  return cities.find(({ id }) => id === cityId);
}
