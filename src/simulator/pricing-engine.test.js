import assert from 'node:assert/strict';
import { getDistance } from '../data/distances.js';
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
  {
    name: 'Cotonou–Porto-Novo : fourgon 1 t',
    run: () => assert.equal(estimate().vehicleCount, 1),
  },
  {
    name: 'Cotonou–Parakou : porteur 8 t',
    run: () => assert.equal(estimate({ destination: 'parakou', vehicleId: 'truck10', weight: 8 }).vehicleCount, 1),
  },
  {
    name: 'Cotonou–Parakou : porteur 25 t',
    run: () => assert.equal(estimate({ destination: 'parakou', vehicleId: 'truck10', weight: 25 }).vehicleCount, 3),
  },
  {
    name: 'Cotonou–Lomé : frais de frontière',
    run: () => assert.ok(estimate({ destination: 'lome', vehicleId: 'truck5', weight: 4 }).lines.some(({ label }) => label.includes('frontière'))),
  },
  {
    name: 'Cotonou–Natitingou : denrées frigorifiées',
    run: () => assert.equal(estimate({ destination: 'natitingou', vehicleId: 'reefer', weight: 6, goodsType: 'perishable' }).goods.id, 'perishable'),
  },
  {
    name: 'Parakou–Lomé : détour via Cotonou',
    run: () => assert.equal(getDistance('parakou', 'lome'), 575),
  },
  {
    name: 'Ville de départ égale à l’arrivée',
    run: () => assert.equal(estimate({ destination: 'cotonou' }).ok, false),
  },
  {
    name: 'Poids nul refusé',
    run: () => assert.equal(estimate({ weight: 0 }).ok, false),
  },
  {
    name: 'Poids négatif refusé',
    run: () => assert.equal(estimate({ weight: -1 }).ok, false),
  },
  {
    name: 'Charge supérieure à 90 t refusée',
    run: () => assert.equal(estimate({ destination: 'niamey', vehicleId: 'semi', weight: 100 }).ok, false),
  },
  {
    name: 'Bohicon : options détaillées',
    run: () => {
      const result = estimate({
        origin: 'bohicon',
        destination: 'cotonou',
        weight: 1.2,
        goodsType: 'fragile',
        options: { assistedLoading: true, insurance: true, express: true },
      });
      assert.equal(result.ok, true);
      assert.equal(result.lines.length, 4);
      assert.ok(result.lines.every(({ amount }) => amount % 500 === 0));
    },
  },
];

for (const { name, run } of testCases) {
  run();
  console.log(`✓ ${name}`);
}

assert.equal(estimate({ goodsType: 'perishable' }).ok, false);
assert.equal(recommendVehicle(2, 'perishable').id, 'reefer');
assert.equal(estimate({ weight: 'abc' }).ok, false);
console.log('✓ Cas limites supplémentaires');
