import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PUBLIC_DEBT_ROWS, publicDebtObservations } from './public-debt.ts';

const csv = await readFile(new URL('../../../data/divida_publica.csv', import.meta.url), 'utf8');

test('preserva valores, datas e proveniência de todas as linhas do CSV', () => {
  const [header, ...lines] = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  assert.equal(header, 'ano;data_referencia;dbgg_percentual_pib;variacao_pp;status;codigo_sgs;metodologia;fonte;url_origem;data_hora_acesso');
  assert.equal(PUBLIC_DEBT_ROWS.length, lines.length);
  for (const [index, line] of lines.entries()) {
    const [year, referenceDate, value, variation, csvStatus, code, methodology, source, url, accessedAt] = line.split(';');
    assert.deepEqual(PUBLIC_DEBT_ROWS[index], {
      year: Number(year), referenceDate, value: Number(value.replace(',', '.')),
      variationPp: variation ? Number(variation.replace(',', '.')) : null,
      csvStatus, sgsCode: Number(code), methodology, source, url, accessedAt
    });
  }
});

test('distingue a quebra metodológica e o dado parcial', () => {
  const before = publicDebtObservations.find(row => row.year === 2007);
  const breakYear = publicDebtObservations.find(row => row.year === 2008);
  const partial = publicDebtObservations.find(row => row.year === 2026);
  assert.equal(before.status, 'verified');
  assert.equal(breakYear.status, 'verified');
  assert.equal(breakYear.seriesBreakBefore, true);
  assert.match(breakYear.note, /Quebra metodológica/);
  assert.equal(partial.status, 'preliminary');
  assert.equal(partial.seriesBreakBefore, true);
  assert.match(partial.note, /parcial/);
  assert.match(partial.provenance.description, /01\/10\/2026/);
});
