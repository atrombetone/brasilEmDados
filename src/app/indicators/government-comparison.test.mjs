import { test } from 'node:test';
import assert from 'node:assert/strict';
import { publicDebtObservations } from '../data/public-debt.ts';
import { buildGovernmentComparisons, comparisonChangeValue } from './government-comparison.ts';

const governments = [
  { id: 'lula-2', name: 'Lula 2', startYear: 2007, endYear: 2010 },
  { id: 'dilma-2', name: 'Dilma 2', startYear: 2015, endYear: 2016 },
  { id: 'temer', name: 'Temer', startYear: 2016, endYear: 2018 },
  { id: 'lula-3', name: 'Lula 3', startYear: 2023, endYear: 2026 }
];
const segments = [{ startYear: 2003, label: 'SGS 4537' }, { startYear: 2008, label: 'SGS 13762' }];
const rows = buildGovernmentComparisons(governments, publicDebtObservations, 2026, 'endpoints', segments);

test('separa a mudança metodológica dentro do mesmo governo', () => {
  const lula = rows.filter(row => row.government.id === 'lula-2');
  assert.equal(lula.length, 2);
  assert.deepEqual(lula.map(row => [row.startYear, row.endYear, row.segmentLabel]),
    [[2007, 2007, 'SGS 4537'], [2008, 2010, 'SGS 13762']]);
  assert.equal(lula[0].last.value, 63.02);
  assert.equal(comparisonChangeValue(lula[0], 'percentage-points'), null);
  assert.ok(Math.abs(comparisonChangeValue(lula[1], 'percentage-points') - (-4.21)) < 1e-9);
});

test('não atribui 2016 nem utiliza o valor parcial de 2026', () => {
  const dilma = rows.find(row => row.government.id === 'dilma-2');
  const temer = rows.find(row => row.government.id === 'temer');
  const lula = rows.find(row => row.government.id === 'lula-3');
  assert.deepEqual([dilma.first.year, dilma.last.year, dilma.count, dilma.expected], [2015, 2015, 1, 1]);
  assert.equal(comparisonChangeValue(dilma, 'percentage-points'), null);
  assert.deepEqual([temer.first.year, temer.last.year, temer.count, temer.expected], [2017, 2018, 2, 2]);
  assert.ok(dilma.transition && temer.transition);
  assert.deepEqual([lula.first.year, lula.last.year, lula.count, lula.expected], [2023, 2025, 3, 3]);
  assert.equal(lula.incomplete, true);
});

test('mantém a agregação sem segmentos para outros indicadores', () => {
  const [row] = buildGovernmentComparisons([governments[0]], publicDebtObservations, 2026, 'mean');
  assert.equal(row.startYear, 2007);
  assert.equal(row.endYear, 2010);
  assert.equal(row.count, 4);
  assert.equal(row.segmentLabel, null);
  assert.ok(Math.abs(row.mean - (63.02 + 55.98 + 59.21 + 51.77) / 4) < 1e-9);
});
