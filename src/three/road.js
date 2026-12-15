// Route qui défile vers -X (le camion avance vers +X) : asphalte, bas-côtés, marquage central et bornes.
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry } from 'three';

const ROAD_LENGTH = 40;
const DASH_SPACING = 2.6;
const POST_SPACING = 6.5;

export function createRoad() {
  const road = new Group();
  const geometries = [];
  const materialList = [];
  const track = (geometry, material) => { geometries.push(geometry); materialList.push(material); return new Mesh(geometry, material); };

  const asphalt = track(new PlaneGeometry(ROAD_LENGTH, 5.2), new MeshStandardMaterial({ color: '#26353f', roughness: 1 }));
  asphalt.rotation.x = -Math.PI / 2;
  road.add(asphalt);

  const shoulderMaterial = new MeshStandardMaterial({ color: '#8a6a4a', roughness: 1 }); // latérite
  for (const z of [3.6, -3.6]) {
    const shoulder = track(new PlaneGeometry(ROAD_LENGTH, 2), shoulderMaterial);
    shoulder.rotation.x = -Math.PI / 2;
    shoulder.position.set(0, -0.01, z);
    road.add(shoulder);
  }

  const lineMaterial = new MeshBasicMaterial({ color: '#efe9de' });
  for (const z of [2.45, -2.45]) {
    const edgeLine = track(new BoxGeometry(ROAD_LENGTH, 0.02, 0.08), lineMaterial);
    edgeLine.position.set(0, 0.01, z);
    road.add(edgeLine);
  }

  const dashGeometry = new BoxGeometry(1.3, 0.02, 0.1);
  geometries.push(dashGeometry);
  const dashes = [];
  for (let x = -ROAD_LENGTH / 2; x < ROAD_LENGTH / 2; x += DASH_SPACING) {
    const dash = new Mesh(dashGeometry, lineMaterial);
    dash.position.set(x, 0.015, 0);
    road.add(dash);
    dashes.push(dash);
  }

  // Bornes kilométriques blanches à tête orange, de part et d'autre
  const postGeometry = new BoxGeometry(0.18, 0.5, 0.12);
  const capGeometry = new BoxGeometry(0.19, 0.14, 0.13);
  const postMaterial = new MeshStandardMaterial({ color: '#f4efe6', roughness: 0.7 });
  const capMaterial = new MeshStandardMaterial({ color: '#e8590c', roughness: 0.6 });
  geometries.push(postGeometry, capGeometry);
  materialList.push(postMaterial, capMaterial);
  const posts = [];
  for (let x = -ROAD_LENGTH / 2; x < ROAD_LENGTH / 2; x += POST_SPACING) {
    for (const z of [3.1, -3.1]) {
      const post = new Group();
      const body = new Mesh(postGeometry, postMaterial);
      body.position.y = 0.25;
      const cap = new Mesh(capGeometry, capMaterial);
      cap.position.y = 0.52;
      post.add(body, cap);
      post.position.set(x + (z > 0 ? 0 : POST_SPACING / 2), 0, z);
      road.add(post);
      posts.push(post);
    }
  }

  const half = ROAD_LENGTH / 2;
  function update(distance) {
    for (const item of [...dashes, ...posts]) {
      item.position.x -= distance;
      if (item.position.x < -half) item.position.x += ROAD_LENGTH;
    }
  }

  function dispose() {
    geometries.forEach((geometry) => geometry.dispose());
    new Set(materialList).forEach((material) => material.dispose());
  }

  return { road, update, dispose };
}
