// Génère src/data/geo.js à partir de données géographiques ouvertes (domaine public) :
// - Bénin et départements : geoBoundaries (gbOpen BEN ADM0 / ADM1, version simplifiée)
// - Pays voisins et fleuves : Natural Earth 1:50m
// Usage : npm run geo   (nécessite un accès réseau ; le fichier généré est versionné)
import { writeFile } from 'node:fs/promises';

const GEOBOUNDARIES = 'https://www.geoboundaries.org/api/current/gbOpen/BEN';
const NATURAL_EARTH = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson';
// Emprise de la carte [ouest, sud, est, nord] : Bénin + villes des corridors (Lomé, Lagos, Niamey, Ouagadougou).
export const BBOX = [-2.1, 5.7, 4.4, 13.95];
const TOLERANCE = 0.012; // degrés (~1,3 km), sous le pixel à l'échelle affichée
const PRECISION = 1000;  // 3 décimales

const DEPARTMENT_NAMES = { Oueme: 'Ouémé', Atlanique: 'Atlantique' };
const NEIGHBOURS = ['Togo', 'Nigeria', 'Niger', 'Burkina Faso', 'Ghana', 'Mali'];
const RIVERS = ['Niger'];

async function json(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

async function geoBoundaries(level) {
  const meta = await json(`${GEOBOUNDARIES}/${level}/`);
  return json(meta.simplifiedGeometryGeoJSON);
}

// Douglas-Peucker
function simplify(points, tolerance) {
  if (points.length <= 3) return points;
  const sqTolerance = tolerance * tolerance;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [first, last] = stack.pop();
    let maxDistance = 0;
    let index = 0;
    for (let i = first + 1; i < last; i += 1) {
      const distance = segmentDistanceSq(points[i], points[first], points[last]);
      if (distance > maxDistance) { maxDistance = distance; index = i; }
    }
    if (maxDistance > sqTolerance) {
      keep[index] = 1;
      stack.push([first, index], [index, last]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

function segmentDistanceSq([px, py], [ax, ay], [bx, by]) {
  let dx = bx - ax;
  let dy = by - ay;
  if (dx || dy) {
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    ax += t * dx; ay += t * dy;
  }
  dx = px - ax; dy = py - ay;
  return dx * dx + dy * dy;
}

// Sutherland-Hodgman : découpe un anneau de polygone sur l'emprise rectangulaire.
function clipRing(ring, [west, south, east, north]) {
  const edges = [
    [(p) => p[0] >= west, (a, b) => intersectX(a, b, west)],
    [(p) => p[0] <= east, (a, b) => intersectX(a, b, east)],
    [(p) => p[1] >= south, (a, b) => intersectY(a, b, south)],
    [(p) => p[1] <= north, (a, b) => intersectY(a, b, north)],
  ];
  let output = ring;
  for (const [inside, intersect] of edges) {
    const input = output;
    output = [];
    for (let i = 0; i < input.length; i += 1) {
      const current = input[i];
      const previous = input[(i + input.length - 1) % input.length];
      if (inside(current)) {
        if (!inside(previous)) output.push(intersect(previous, current));
        output.push(current);
      } else if (inside(previous)) {
        output.push(intersect(previous, current));
      }
    }
    if (!output.length) break;
  }
  return output;
}
const intersectX = ([ax, ay], [bx, by], x) => [x, ay + ((by - ay) * (x - ax)) / (bx - ax)];
const intersectY = ([ax, ay], [bx, by], y) => [ax + ((bx - ax) * (y - ay)) / (by - ay), y];

// Lignes (fleuves) : on garde les tronçons dont les points sont dans l'emprise.
function clipLine(line, [west, south, east, north]) {
  const parts = [];
  let current = [];
  for (const point of line) {
    const inside = point[0] >= west && point[0] <= east && point[1] >= south && point[1] <= north;
    if (inside) current.push(point);
    else if (current.length) { parts.push(current); current = []; }
  }
  if (current.length) parts.push(current);
  return parts.filter((part) => part.length > 1);
}

const round = ([lon, lat]) => [Math.round(lon * PRECISION) / PRECISION, Math.round(lat * PRECISION) / PRECISION];
const polygonsOf = (geometry) => (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates);
const outerRings = (geometry, minPoints = 4) => polygonsOf(geometry)
  .map(([outer]) => simplify(outer, TOLERANCE).map(round))
  .filter((ring) => ring.length >= minPoints);

function ringArea(ring) {
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) area += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]);
  return Math.abs(area / 2);
}

const [benin0, benin1, countries, rivers] = await Promise.all([
  geoBoundaries('ADM0'),
  geoBoundaries('ADM1'),
  json(`${NATURAL_EARTH}/ne_50m_admin_0_countries.geojson`),
  json(`${NATURAL_EARTH}/ne_50m_rivers_lake_centerlines.geojson`),
]);

const beninOutline = outerRings(benin0.features[0].geometry).sort((a, b) => ringArea(b) - ringArea(a))[0];
const departments = benin1.features.map((feature) => ({
  name: DEPARTMENT_NAMES[feature.properties.shapeName] ?? feature.properties.shapeName,
  rings: outerRings(feature.geometry).filter((ring) => ringArea(ring) > 0.001),
}));
const neighbours = countries.features
  .filter((feature) => NEIGHBOURS.includes(feature.properties.NAME))
  .map((feature) => ({
    name: feature.properties.NAME_FR ?? feature.properties.NAME,
    rings: polygonsOf(feature.geometry)
      .map(([outer]) => clipRing(outer, BBOX))
      .filter((ring) => ring.length >= 3)
      .map((ring) => simplify(ring, TOLERANCE).map(round))
      .filter((ring) => ring.length >= 3 && ringArea(ring) > 0.01),
  }))
  .filter(({ rings }) => rings.length);
const riverLines = rivers.features
  .filter((feature) => RIVERS.includes(feature.properties.name))
  .flatMap((feature) => (feature.geometry.type === 'LineString' ? [feature.geometry.coordinates] : feature.geometry.coordinates))
  .flatMap((line) => clipLine(line, BBOX))
  .map((line) => simplify(line, TOLERANCE).map(round));

const banner = `// Fichier généré par tools/build-geo.mjs (npm run geo) : ne pas modifier à la main.
// Sources (domaine public) : geoBoundaries gbOpen BEN ADM0/ADM1 ; Natural Earth 1:50m (pays, fleuves).
// Coordonnées [longitude, latitude], simplifiées pour une carte web.
`;
const body = [
  `export const MAP_BBOX = ${JSON.stringify(BBOX)};`,
  `export const beninOutline = ${JSON.stringify(beninOutline)};`,
  `export const departments = ${JSON.stringify(departments)};`,
  `export const neighbours = ${JSON.stringify(neighbours)};`,
  `export const rivers = ${JSON.stringify(riverLines)};`,
].join('\n');
await writeFile(new URL('../src/data/geo.js', import.meta.url), `${banner}${body}\n`);

const count = (rings) => rings.reduce((sum, ring) => sum + ring.length, 0);
console.log(`Bénin : ${beninOutline.length} points ; départements : ${departments.length} (${departments.reduce((s, d) => s + count(d.rings), 0)} points)`);
console.log(`Voisins : ${neighbours.map(({ name, rings }) => `${name} ${count(rings)}`).join(', ')} ; fleuves : ${riverLines.length} tronçon(s)`);
