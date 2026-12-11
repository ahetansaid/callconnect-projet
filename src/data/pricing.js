export const vehicles = [
  { id: 'van', label: 'Fourgon', capacity: 1.5, perKm: 350, baseFee: 15000, refrigerated: false, use: 'Petits lots et livraison urbaine' },
  { id: 'truck5', label: 'Camion 5 t', capacity: 5, perKm: 600, baseFee: 25000, refrigerated: false, use: 'Palettes et marchandises générales' },
  { id: 'truck10', label: 'Porteur 10 t', capacity: 10, perKm: 900, baseFee: 40000, refrigerated: false, use: 'Lots lourds et matériaux' },
  { id: 'semi', label: 'Semi-remorque', capacity: 30, perKm: 1400, baseFee: 70000, refrigerated: false, use: 'Volumes importants et longue distance' },
  { id: 'reefer', label: 'Camion frigorifique', capacity: 8, perKm: 1150, baseFee: 55000, refrigerated: true, use: 'Denrées nécessitant une température suivie' },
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
  estimateMargin: 0.1,
  maxWeight: 90,
  roundingUnit: 500,
};
