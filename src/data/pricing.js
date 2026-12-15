// Tarifs de départ en FCFA, à ajuster sans toucher au moteur de calcul.
// volume : volume utile indicatif en m³. silhouette : dessin utilisé dans la section Flotte.
export const vehicles = [
  { id: 'van', label: 'Fourgon', capacity: 1.5, volume: 12, perKm: 350, baseFee: 15000, refrigerated: false, silhouette: 'van', use: 'Petits lots, colis et tournées dans le Grand Nokoué' },
  { id: 'truck5', label: 'Camion 5 t', capacity: 5, volume: 28, perKm: 600, baseFee: 25000, refrigerated: false, silhouette: 'box', use: 'Palettes et marchandises générales entre villes' },
  { id: 'truck10', label: 'Porteur 10 t', capacity: 10, volume: 45, perKm: 900, baseFee: 40000, refrigerated: false, silhouette: 'flatbed', use: 'Sacs de ciment, fers à béton, lots lourds sur plateau' },
  { id: 'semi', label: 'Semi-remorque', capacity: 30, volume: 86, perKm: 1400, baseFee: 70000, refrigerated: false, silhouette: 'semi', use: 'Conteneurs, vrac et corridors sous-régionaux' },
  { id: 'reefer', label: 'Camion frigorifique', capacity: 8, volume: 34, perKm: 1150, baseFee: 55000, refrigerated: true, silhouette: 'reefer', use: 'Produits frais, poisson, produits laitiers, entre 0 et 8 °C' },
];

export const goodsTypes = [
  { id: 'general', label: 'Générale / palettisée', coefficient: 1 },
  { id: 'bulk', label: 'Vrac / matériaux BTP', coefficient: 0.95 },
  { id: 'fragile', label: 'Fragile', coefficient: 1.25 },
  { id: 'perishable', label: 'Denrées périssables', coefficient: 1.15, refrigerated: true },
];

export const pricing = {
  options: {
    assistedLoading: { label: 'Chargement et déchargement assistés', amount: 25000 },
    insurance: { label: 'Assurance marchandise', rate: 0.03 },
    express: { label: 'Livraison express', rate: 0.2 },
  },
  borderFee: 60000,
  averageSpeedKmh: 55,
  drivingHoursPerDay: 9,
  preparationDays: 1,
  estimateMargin: 0.1,
  maxWeight: 90,
  roundingUnit: 500,
  currency: 'FCFA',
};
