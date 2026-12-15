// Projection équirectangulaire simple, suffisante pour des cartes schématiques à l'échelle d'un pays.
export function createProjection(points, { width, height, padding = 16 }) {
  const lons = points.map(([lon]) => lon);
  const lats = points.map(([, lat]) => lat);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const midLat = ((minLat + maxLat) / 2) * (Math.PI / 180);
  const spanX = (maxLon - minLon) * Math.cos(midLat) || 1;
  const spanY = maxLat - minLat || 1;
  const scale = Math.min((width - padding * 2) / spanX, (height - padding * 2) / spanY);
  const offsetX = (width - spanX * scale) / 2;
  const offsetY = (height - spanY * scale) / 2;

  return ([lon, lat]) => [
    Math.round((offsetX + (lon - minLon) * Math.cos(midLat) * scale) * 10) / 10,
    Math.round((offsetY + (maxLat - lat) * scale) * 10) / 10,
  ];
}

export function toPath(points, project, close = false) {
  const path = points.map((point, index) => `${index ? 'L' : 'M'}${project(point).join(' ')}`).join('');
  return close ? `${path}Z` : path;
}

export const cityPoint = ({ lon, lat }) => [lon, lat];
