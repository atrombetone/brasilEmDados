import type { IndicatorObservation } from '../models/study.models';

const source = 'Banco Central do Brasil - SGS';
const accessedAt = '29/12/2026 14:12:00 BRT';
const oldUrl = 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.4537/dados?formato=json&dataInicial=01/01/2003&dataFinal=31/12/2007';
const currentUrl = 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.13762/dados?formato=json&dataInicial=01/01/2006&dataFinal=29/12/2026';

const values: ReadonlyArray<readonly [number, number, number | null]> = [
  [2003, 71.51, null], [2004, 68.03, -3.48], [2005, 66.97, -1.06],
  [2006, 64.60, -2.37], [2007, 63.02, -1.58], [2008, 55.98, null],
  [2009, 59.21, 3.23], [2010, 51.77, -7.44], [2011, 51.27, -0.50],
  [2012, 53.67, 2.40], [2013, 51.54, -2.13], [2014, 56.28, 4.74],
  [2015, 65.50, 9.22], [2016, 69.84, 4.34], [2017, 73.72, 3.88],
  [2018, 75.27, 1.55], [2019, 74.44, -0.83], [2020, 86.94, 12.50],
  [2021, 77.31, -9.63], [2022, 71.68, -5.63], [2023, 73.83, 2.15],
  [2024, 76.27, 2.44], [2025, 78.16, 1.89], [2026, 83.28, 5.12]
];

export const PUBLIC_DEBT_ROWS = values.map(([year, value, variationPp]) => {
  const oldMethod = year <= 2007;
  const partial = year === 2026;
  return {
    year,
    referenceDate: `01/${partial ? '10' : '12'}/${year}`,
    value,
    variationPp,
    csvStatus: partial ? 'parcial_ultimo_dado_disponivel_outubro'
      : year === 2008 ? 'fechamento_anual_com_quebra_metodologica' : 'fechamento_anual',
    sgsCode: oldMethod ? 4537 : 13762,
    methodology: oldMethod ? 'metodologia_vigente_ate_2007' : 'metodologia_vigente_a_partir_de_2008',
    source,
    url: oldMethod ? oldUrl : currentUrl,
    accessedAt
  };
});

const numberFormat = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const publicDebtObservations: IndicatorObservation[] = PUBLIC_DEBT_ROWS.map(row => {
  const partial = row.csvStatus === 'parcial_ultimo_dado_disponivel_outubro';
  const breakInMethodology = row.csvStatus === 'fechamento_anual_com_quebra_metodologica';
  const variation = row.variationPp === null
    ? 'Variação não informada no CSV.'
    : `Variação informada em relação a dezembro do ano anterior: ${numberFormat.format(row.variationPp)} p.p.`;
  return {
    year: row.year,
    value: row.value,
    status: partial ? 'preliminary' : 'verified',
    sourceIds: ['bcb'],
    seriesBreakBefore: breakInMethodology || partial,
    provenance: {
      url: row.url,
      accessedAt: row.accessedAt,
      description: `${row.source}, série ${row.sgsCode}, referência ${row.referenceDate}. Horário de acesso informado no CSV.`
    },
    note: `${partial ? 'Outubro: dado parcial, não é fechamento anual. ' : 'Posição de dezembro. '}` +
      `${breakInMethodology ? 'Quebra metodológica; não comparar diretamente com 2007. ' : ''}${variation}`
  };
});
