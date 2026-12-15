// Cartes SVG générées depuis src/data (au build et dans le navigateur) :
// frontières réelles (geo.js), villes et axes (distances.js).
import { HOME_COUNTRY, PIVOT_CITY, cities, corridorAxes, getCity, roadAxes } from '../data/distances.js';
import { MAP_BBOX, beninOutline, departments, neighbours, rivers } from '../data/geo.js';
import { escapeHtml } from './format.js';
import { cityPoint, createProjection, toPath } from './map-projection.js';

const [west, south, east, north] = MAP_BBOX;
const MAP_SIZE = { width: 360, height: 460, padding: 0 };
const project = createProjection([[west, south], [east, north]], MAP_SIZE);
const viewBox = `0 0 ${MAP_SIZE.width} ${MAP_SIZE.height}`;

const ringsPath = (rings) => rings.map((ring) => toPath(ring, project, true)).join('');
const neighbourPaths = neighbours.map(({ rings }) => `<path class="map-neighbour" d="${ringsPath(rings)}"/>`).join('');
const departmentPaths = departments.map(({ name, rings }) => `<path class="map-department" d="${ringsPath(rings)}"><title>${escapeHtml(name)}</title></path>`).join('');
const outlinePath = `<path class="map-border" d="${toPath(beninOutline, project, true)}"/>`;
const riverPaths = rivers.map((line) => `<path class="map-river" d="${toPath(line, project)}"/>`).join('');
const baseLayers = `<rect class="map-sea" width="${MAP_SIZE.width}" height="${MAP_SIZE.height}"/>${neighbourPaths}${departmentPaths}${outlinePath}${riverPaths}`;

// Noms de pays et d'océan, placés à la main sur des zones libres de villes.
const AREA_LABELS = [
  ['Togo', 1.05, 8.45], ['Nigeria', 3.85, 9.6], ['Niger', 3.55, 13.2], ['Burkina Faso', -0.6, 11.35],
  ['Ghana', -1.15, 8.6], ['Bénin', 2.3, 10.7], ['Océan Atlantique', 3.05, 5.84],
];
const areaLabels = AREA_LABELS.map(([name, lon, lat]) => {
  const [x, y] = project([lon, lat]);
  return `<text class="map-area${name === 'Bénin' ? ' map-area--home' : ''}" x="${x}" y="${y}" text-anchor="middle">${name}</text>`;
}).join('');

const LABEL_POSITION = { cotonou: 'below', 'porto-novo': 'above', lagos: 'right', ouidah: 'left', bohicon: 'left', 'dassa-zoume': 'left', djougou: 'left', natitingou: 'left', lome: 'below', ouagadougou: 'right', malanville: 'below', niamey: 'right' };
const LABEL_OFFSETS = { right: [8, 4, 'start'], left: [-8, 4, 'end'], below: [0, 17, 'middle'], above: [0, -10, 'middle'] };

function cityMarker(city, { label = true, emphasis = false } = {}) {
  const [x, y] = project(cityPoint(city));
  const [dx, dy, anchor] = LABEL_OFFSETS[LABEL_POSITION[city.id] ?? 'right'];
  const classes = ['map-city', city.country !== HOME_COUNTRY && 'map-city--foreign', emphasis && 'map-city--hub'].filter(Boolean).join(' ');
  const text = label ? `<text x="${x + dx}" y="${y + dy}" text-anchor="${anchor}">${escapeHtml(city.name)}</text>` : '';
  return `<g class="${classes}"><circle cx="${x}" cy="${y}" r="${emphasis ? 6 : 4}"/>${text}</g>`;
}

const axisPath = (ids) => toPath(ids.map((id) => cityPoint(getCity(id))), project);

export function zonesMapTemplate() {
  const corridors = corridorAxes.map((axis) => `<path class="map-corridor" d="${axisPath(axis)}"/>`).join('');
  const roads = roadAxes.map((axis) => `<path class="map-road" d="${axisPath(axis)}"/>`).join('');
  const markers = cities.map((city) => cityMarker(city, { label: city.id !== 'abomey-calavi', emphasis: city.id === PIVOT_CITY })).join('');
  return `<svg class="zones-map" viewBox="${viewBox}" role="img" aria-labelledby="map-title map-desc">
      <title id="map-title">Carte du Bénin et des axes desservis depuis Cotonou</title>
      <desc id="map-desc">Le Bénin et ses 12 départements, entre le Togo, le Nigeria, le Niger et le Burkina Faso. Axe nord Cotonou, Bohicon, Dassa-Zoumè, Parakou, Malanville ; branche Parakou, Djougou, Natitingou ; corridors vers Lomé, Lagos, Niamey et Ouagadougou.</desc>
      ${baseLayers}${areaLabels}${corridors}${roads}${markers}
    </svg>`;
}

// Carte du résultat du simulateur : trajet surligné (via le pivot si besoin), autres villes en fond.
export function routeMapTemplate(stops) {
  const routeIds = stops.map(({ id }) => id);
  const background = cities.filter(({ id }) => !routeIds.includes(id)).map((city) => cityMarker(city, { label: false })).join('');
  const stopMarkers = stops.map((city, index) => cityMarker(city, { label: false, emphasis: index === 0 || index === stops.length - 1 })).join('');
  return `<svg class="route-map" viewBox="${viewBox}" aria-hidden="true" focusable="false">
      ${baseLayers}${background}
      <path class="route-map__line" pathLength="1" d="${axisPath(routeIds)}"/>${stopMarkers}
    </svg>`;
}
