import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASIC_PRICES, PRICE_PRODUCTS } from '../data/basic-prices.ts';

const csv = await readFile(new URL('../../../data/estimativa_precos_10_produtos_2019_2026.csv', import.meta.url), 'utf8');

test('preserva todas as observações e preços do CSV', () => {
  const rows = BASIC_PRICES;
  const lines = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/).slice(1);
  assert.equal(rows.length, lines.length);
  assert.equal(rows[0].month, '2019-01');
  assert.equal(rows.at(-1).month, '2026-11');
  for (const [index, line] of lines.entries()) {
    const cells = line.split(';');
    assert.equal(rows[index].month, cells[0]);
    for (const [column, product] of PRICE_PRODUCTS.entries()) {
      assert.equal(rows[index].prices[product.key], Number(cells[column + 1].replace(',', '.')));
    }
  }
});
