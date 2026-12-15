// Coordonnées et chiffres fictifs : à remplacer avant toute exploitation commerciale.
export const company = {
  name: 'Turbo Transport',
  siteUrl: 'https://turbo-transport-ten.vercel.app/',
  foundingYear: 2018,
  phone: '+229 01 61 24 38 50',
  phoneLink: '+2290161243850',
  whatsappNumber: '2290161243850',
  email: 'contact@turbotransport.bj',
  address: {
    street: 'Rue 1024, quartier Gbégamey',
    city: 'Cotonou',
    country: 'Bénin',
    countryCode: 'BJ',
  },
  openingHours: 'Lundi–samedi, 7 h 30–18 h · Astreinte téléphonique le dimanche',
  openingHoursSchema: 'Mo-Sa 07:30-18:00',
  areaServed: ['Bénin', 'Togo', 'Nigeria', 'Niger', 'Burkina Faso'],
  priceRange: 'À partir de 15 000 FCFA',
  stats: [
    { value: '8 ans', label: 'sur les routes du Bénin' },
    { value: '24', label: 'véhicules, du fourgon à la semi-remorque' },
    { value: '14', label: 'villes desservies, dont 4 hors Bénin' },
    { value: '1 jour', label: 'pour une première réponse au devis' },
  ],
};

export function whatsappUrl(message = '') {
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${company.whatsappNumber}${text}`;
}

export function formatAddress({ street, city, country } = company.address) {
  return `${street}\n${city}, ${country}`;
}
