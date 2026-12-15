// Camion low-poly en primitives : cabine orange, caisson sable, châssis encre. Le camion avance vers +X.
import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial } from 'three';

const materials = {
  cabin: new MeshStandardMaterial({ color: '#e8590c', roughness: 0.55 }),
  cargo: new MeshStandardMaterial({ color: '#efe8db', roughness: 0.85 }),
  rib: new MeshStandardMaterial({ color: '#d8cfbf', roughness: 0.9 }),
  chassis: new MeshStandardMaterial({ color: '#17232c', roughness: 0.8 }),
  glass: new MeshStandardMaterial({ color: '#8fb3ba', roughness: 0.15, metalness: 0.3 }),
  tyre: new MeshStandardMaterial({ color: '#0f1418', roughness: 1 }),
  rim: new MeshStandardMaterial({ color: '#b9c1c0', roughness: 0.45, metalness: 0.5 }),
  light: new MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd27a', emissiveIntensity: 0.9 }),
  rearLight: new MeshStandardMaterial({ color: '#b3261e', emissive: '#7a120c', emissiveIntensity: 0.6 }),
};

function box(width, height, depth, material, [x, y, z]) {
  const mesh = new Mesh(new BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  return mesh;
}

function wheel(x, z) {
  const group = new Group();
  const tyre = new Mesh(new CylinderGeometry(0.38, 0.38, 0.26, 14), materials.tyre);
  const rim = new Mesh(new CylinderGeometry(0.2, 0.2, 0.28, 8), materials.rim);
  group.add(tyre, rim);
  group.rotation.x = Math.PI / 2; // axe des roues le long de Z
  group.position.set(x, 0.38, z);
  return group;
}

export function createTruck() {
  const truck = new Group();

  // Caisson avec raidisseurs verticaux
  truck.add(box(2.7, 1.3, 1.6, materials.cargo, [-0.55, 1.45, 0]));
  for (let x = -1.75; x <= 0.65; x += 0.6) {
    truck.add(box(0.05, 1.3, 1.64, materials.rib, [x, 1.45, 0]));
  }
  truck.add(box(0.04, 0.16, 0.3, materials.rearLight, [-1.92, 0.78, 0.6]));
  truck.add(box(0.04, 0.16, 0.3, materials.rearLight, [-1.92, 0.78, -0.6]));

  // Cabine, pare-brise, vitres latérales, calandre, pare-chocs, phares
  truck.add(box(1.05, 1.15, 1.56, materials.cabin, [1.42, 1.3, 0]));
  truck.add(box(0.35, 0.45, 1.56, materials.cabin, [2.07, 0.95, 0]));
  truck.add(box(0.04, 0.5, 1.3, materials.glass, [1.96, 1.55, 0]));
  truck.add(box(0.55, 0.42, 0.04, materials.glass, [1.5, 1.55, 0.79]));
  truck.add(box(0.55, 0.42, 0.04, materials.glass, [1.5, 1.55, -0.79]));
  truck.add(box(0.06, 0.3, 0.9, materials.chassis, [2.25, 0.98, 0]));
  truck.add(box(0.16, 0.18, 1.7, materials.chassis, [2.3, 0.62, 0]));
  truck.add(box(0.06, 0.14, 0.26, materials.light, [2.26, 0.98, 0.62]));
  truck.add(box(0.06, 0.14, 0.26, materials.light, [2.26, 0.98, -0.62]));

  // Châssis et garde-boue
  truck.add(box(4.1, 0.24, 1.2, materials.chassis, [0.1, 0.72, 0]));
  truck.add(box(0.95, 0.08, 1.7, materials.chassis, [1.55, 0.83, 0]));

  const wheels = [];
  for (const x of [1.55, -0.95, -1.5]) {
    for (const z of [0.72, -0.72]) {
      const item = wheel(x, z);
      truck.add(item);
      wheels.push(item);
    }
  }
  return { truck, wheels };
}

export function disposeTruck(truck) {
  truck.traverse((object) => object.geometry?.dispose());
  Object.values(materials).forEach((material) => material.dispose());
}
