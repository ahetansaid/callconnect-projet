// Scénarios du guide développeur (C.3) et cas limites. Exécution : npm run test:simulator
import assert from 'node:assert/strict';
import { getDistance, getRoute } from '../data/distances.js';
import { calculateEstimate, recommendVehicle } from './pricing-engine.js';

const estimate = (overrides = {}) => calculateEstimate({
  origin: 'cotonou',
  destination: 'porto-novo',
  vehicleId: 'van',
  weight: 1,
  goodsType: 'general',
  options: {},
  ...overrides,
});

const testCases = [
  ['1. Cotonou → Porto-Novo, fourgon 1 t : 1 véhicule, petit montant', () => {
    const result = estimate();
    assert.equal(result.ok, true);
    assert.equal(result.vehicleCount, 1);
    assert.equal(result.total, 26000); // (15 000 + 32 × 350) = 26 200, arrondi à 500
  }],
  ['2. Cotonou → Parakou, porteur 8 t : 1 véhicule', () => {
    const result = estimate({ destination: 'parakou', vehicleId: 'truck10', weight: 8 });
    assert.equal(result.vehicleCount, 1);
    assert.equal(result.total, 413500); // 40 000 + 415 × 900
    assert.equal(result.estimatedDays, 2); // 415 / (55 × 9) → 1 jour + 1 jour de préparation
  }],
  ['3. Cotonou → Parakou, porteur 25 t : 3 véhicules', () => {
    const result = estimate({ destination: 'parakou', vehicleId: 'truck10', weight: 25 });
    assert.equal(result.vehicleCount, 3);
    assert.equal(result.total, 1240500);
  }],
  ['4. Cotonou → Lomé, camion 4 t : frontière ajoutée', () => {
    const result = estimate({ destination: 'lome', vehicleId: 'truck5', weight: 4 });
    assert.ok(result.lines.some(({ id }) => id === 'border'));
    assert.equal(result.total, 181000); // 121 000 + 60 000
  }],
  ['5. Cotonou → Natitingou, frigorifique 6 t : coefficient périssable', () => {
    const result = estimate({ destination: 'natitingou', vehicleId: 'reefer', weight: 6, goodsType: 'perishable' });
    assert.equal(result.lines[0].formula.coefficient, 1.15);
    assert.equal(result.total, 888500); // 772 600 × 1,15 = 888 490
  }],
  ['6. Parakou → Lomé, camion 3 t : trajet pivot par Cotonou', () => {
    assert.equal(getDistance('parakou', 'lome'), 575);
    const result = estimate({ origin: 'parakou', destination: 'lome', vehicleId: 'truck5', weight: 3 });
    assert.deepEqual(result.stops.map(({ id }) => id), ['parakou', 'cotonou', 'lome']);
    assert.equal(result.total, 430000);
  }],
  ['7. Cotonou → Cotonou : erreur', () => {
    const result = estimate({ destination: 'cotonou' });
    assert.equal(result.ok, false);
    assert.equal(result.field, 'route');
  }],
  ['8. Cotonou → Parakou, poids 0 : erreur', () => {
    const result = estimate({ destination: 'parakou', vehicleId: 'truck5', weight: 0 });
    assert.equal(result.ok, false);
    assert.equal(result.field, 'weight');
  }],
  ['9. Cotonou → Niamey, semi 100 t : devis spécifique', () => {
    const result = estimate({ destination: 'niamey', vehicleId: 'semi', weight: 100 });
    assert.equal(result.ok, false);
    assert.equal(result.specificQuote, true);
  }],
  ['10. Cotonou → Bohicon, fourgon 1,2 t, toutes options : détail cohérent', () => {
    const result = estimate({
      destination: 'bohicon',
      weight: '1,2',
      options: { assistedLoading: true, insurance: true, express: true },
    });
    assert.equal(result.ok, true);
    assert.deepEqual(result.lines.map(({ id }) => id), ['transport', 'assistedLoading', 'insurance', 'express']);
    assert.deepEqual(result.lines.map(({ amount }) => amount), [59000, 25000, 2500, 17000]);
    assert.equal(result.total, result.lines.reduce((sum, { amount }) => sum + amount, 0));
    assert.ok(result.lines.every(({ amount }) => amount % 500 === 0));
    assert.ok(result.min < result.total && result.total < result.max);
  }],
  ['Poids négatif ou non numérique refusé', () => {
    assert.equal(estimate({ weight: -1 }).ok, false);
    assert.equal(estimate({ weight: 'abc' }).ok, false);
    assert.equal(estimate({ weight: '' }).ok, false);
  }],
  ['Périssables + véhicule standard : frigorifique proposé', () => {
    const result = estimate({ goodsType: 'perishable' });
    assert.equal(result.ok, false);
    assert.equal(result.suggestion.id, 'reefer');
  }],
  ['Recommandation selon le tonnage', () => {
    assert.equal(recommendVehicle(1.2, 'general').id, 'van');
    assert.equal(recommendVehicle(7, 'general').id, 'truck10'); // jamais le frigorifique hors périssables
    assert.equal(recommendVehicle(2, 'perishable').id, 'reefer');
    assert.equal(recommendVehicle(60, 'bulk').id, 'semi');
    const result = estimate({ vehicleId: 'recommended', weight: 60, goodsType: 'bulk' });
    assert.equal(result.vehicleCount, 2);
  }],
  ['Distances symétriques et liaison directe prioritaire', () => {
    assert.equal(getDistance('lome', 'parakou'), getDistance('parakou', 'lome'));
    assert.deepEqual(getRoute('bohicon', 'parakou').stops, ['bohicon', 'parakou']);
  }],
];

let failures = 0;
for (const [name, run] of testCases) {
  try {
    run();
    console.log(`✓ ${name}`);
  } catch (error) {
    failures += 1;
    console.error(`✗ ${name}\n  ${error.message}`);
  }
}
if (failures) {
  console.error(`${failures} scénario(s) en échec.`);
  process.exit(1);
}
console.log(`${testCases.length} scénarios validés.`);
