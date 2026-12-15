// Silhouettes au trait unique (viewBox 96 × 44, épaisseur homogène), une par type de caisse.
const wheels = (...xs) => xs.map((x) => `<circle cx="${x}" cy="36" r="5"/>`).join('');

const shapes = {
  van: `<path d="M14 34V14h38l12 9h8v11"/><path d="M52 14v20M56 17h7l5 5h-12z"/>${wheels(26, 62)}`,
  box: `<path d="M8 33V8h48v25"/><path d="M56 15h14l10 10v8H56"/><path d="M60 18h8l6 7H60z"/><path d="M6 33h76"/>${wheels(20, 70)}`,
  flatbed: `<path d="M4 27h56M4 27v6h56"/><path d="M10 27v-9h14v9M26 27v-6h12v6M40 27V15h16v12"/><path d="M60 13h14l12 12v8H60z"/><path d="M64 16h8l8 9H64z"/>${wheels(16, 30, 76)}`,
  semi: `<path d="M2 31V7h62v24H2"/><path d="M64 28h4M70 13h12l10 10v10H70z"/><path d="M73 16h8l7 7H73z"/>${wheels(10, 22, 34, 80)}`,
  reefer: `<path d="M8 33V9h48v24"/><path d="M12 5h12v4H12z"/><path d="M28 16v10M23 18.5l10 5M23 23.5l10-5"/><path d="M56 15h14l10 10v8H56"/><path d="M60 18h8l6 7H60z"/><path d="M6 33h76"/>${wheels(20, 70)}`,
};

export function vehicleIcon(silhouette) {
  return `<svg class="fleet-icon" viewBox="0 0 96 44" aria-hidden="true" focusable="false">${shapes[silhouette] ?? shapes.box}</svg>`;
}
