import { Indicator, IndicatorObservation, Evidence, StudyPhase } from '../models/study.models';
import { publicDebtObservations } from './public-debt';

export const GDP_NOMINAL_SUMMARY = {
  annual: { year: 2025, trillionsBrl: 12.8, trillionsUsdApprox: 2.28 },
  quarterly: { year: 2026, quarter: 3, billionsBrl: 3453.7 },
  referenceUrl: 'https://www.ibge.gov.br/explica/pib.php'
} as const;

/**
 * PIB real anual em volume, conforme a série do IBGE citada em cada observação.
 * O valor de 2025 permanece preliminar; as outras séries do catálogo continuam pendentes.
 */
const pibRealValues = [
  [2003, 1.1], [2004, 5.8], [2005, 3.2], [2006, 4.0], [2007, 6.1],
  [2008, 5.1], [2009, -0.1], [2010, 7.5], [2011, 4.0], [2012, 1.9],
  [2013, 3.0], [2014, 0.5], [2015, -3.3], [2016, -4.0], [2017, 1.3],
  [2018, 1.8], [2019, 1.2], [2020, -3.9], [2021, 4.8], [2022, 3.0],
  [2023, 3.2], [2024, 3.4]
] as const;

const pibRealProvenance = {
  url: 'https://ftp.ibge.gov.br/Contas_Nacionais/Contas_Nacionais_Trimestrais/Fasciculo_Indicadores_IBGE/pib-vol-val_202504caderno.pdf',
  accessedAt: '2026-12-28',
  description: 'IBGE, Contas Nacionais Trimestrais, 4º trimestre de 2025, Gráfico II.1, página 13. PIB, taxa de crescimento anual em volume (%).'
};

export const pibRealObservations: IndicatorObservation[] = [
  ...pibRealValues.map(([year, value]): IndicatorObservation => ({
    year,
    value,
    status: 'verified',
    sourceIds: ['ibge'],
    provenance: pibRealProvenance
  })),
  {
    year: 2025,
    value: 2.3,
    status: 'preliminary',
    sourceIds: ['ibge'],
    provenance: {
      ...pibRealProvenance,
      description: `${pibRealProvenance.description} Resultado anual preliminar.`
    }
  }
];

const ipcaHistoricalSource = 'https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256-indice-nacional-de-precosconsumidor-amplo.html?edicao=20932&t=series-historicas';
const ipcaHistoricalDescription = 'IBGE, séries históricas do IPCA, Brasil, variação acumulada no ano durante o Plano Real (%), observação de dezembro de';
const ipcaYears = [
  [2003, 9.30], [2004, 7.60], [2005, 5.69], [2006, 3.14], [2007, 4.46],
  [2008, 5.90], [2009, 4.31], [2010, 5.91], [2011, 6.50], [2012, 5.84],
  [2013, 5.91], [2014, 6.41], [2015, 10.67], [2016, 6.29], [2017, 2.95],
  [2018, 3.75], [2019, 4.31], [2020, 4.52], [2021, 10.06], [2022, 5.79],
  [2023, 4.62], [2024, 4.83]
] as const;

export const ipcaObservations: IndicatorObservation[] = [
  ...ipcaYears.map(([year, value]): IndicatorObservation => ({
    year,
    value,
    status: 'verified',
    sourceIds: ['ibge'],
    provenance: {
      url: ipcaHistoricalSource,
      accessedAt: '2026-12-28',
      description: `${ipcaHistoricalDescription} ${year}.`
    },
    ...(year === 2016 ? { note: 'Observação anual única; ano de transição, não dividir ou duplicar entre governos.' } : {})
  })),
  {
    year: 2025,
    value: 4.26,
    status: 'verified',
    sourceIds: ['ibge'],
    provenance: {
      url: 'https://ftp.ibge.gov.br/Precos_Indices_de_Precos_ao_Consumidor/IPCA/Fasciculo_Indicadores_IBGE/ipca-inpc_202512caderno.pdf',
      accessedAt: '2026-12-28',
      description: 'IBGE, Indicadores IBGE — IPCA e INPC, dezembro de 2025, seção 2.2 No ano, IPCA Brasil, variação acumulada de janeiro a dezembro. Resultado anual fechado, publicado em 09/01/2026.'
    }
  }
];

export const INDICATORS: Indicator[] = [
  { id: 'gdp', name: 'Crescimento do PIB real', category: 'Economia', unit: '% a.a.', periodicity: 'Anual', annualMeasure: 'Taxa anual de variação do PIB em volume.', description: 'Variação anual do produto interno bruto em volume.', interpretation: 'Indica a expansão ou contração da produção em volume; não mede por si só sua distribuição.', methodology: 'Variação anual do PIB real; manter a mesma versão da série em todas as comparações.', limitations: 'Não identifica causas nem descreve isoladamente o bem-estar ou a distribuição da renda.', methodologicalChanges: 'Não registradas; conferir revisões antes de comparar.', referenceSourceIds: ['ibge'], comparison: { method: 'mean', changeMetric: 'percentage-points', homogeneous: true, explanation: 'Média aritmética das taxas anuais, não crescimento acumulado.' }, trend: 'positive', status: 'preliminary', updatedAt: '2026-12-28', observations: pibRealObservations },
  { id: 'inflation', name: 'IPCA', category: 'Inflação', unit: '% a.a.', periodicity: 'Mensal', annualMeasure: 'Variação acumulada entre janeiro e dezembro.', description: 'Variação anual do Índice Nacional de Preços ao Consumidor Amplo.', interpretation: 'Mede a variação do nível de preços da cesta acompanhada, não o custo de vida individual.', methodology: 'Usar a variação acumulada no ano civil (janeiro a dezembro), equivalente à variação entre dezembro e dezembro do ano anterior. A média aritmética das taxas anuais não representa a inflação acumulada do período.', limitations: 'O índice agregado não reflete igualmente todas as famílias e regiões; a cesta e sua cobertura mudam ao longo do tempo.', methodologicalChanges: 'Estruturas de ponderação atualizadas com base nas POF 2002–2003, 2008–2009 e 2017–2018. A cobertura geográfica foi ampliada com Vitória e Campo Grande em 2014 e Rio Branco, São Luís e Aracaju em 2018. O IBGE encadeia a série para permitir comparação histórica, mas ela não representa uma cesta fixa.', methodologicalReferences: [
    { title: 'IBGE — atualização da estrutura com a POF 2002–2003', url: 'https://agenciadenoticias.ibge.gov.br/agencia-sala-de-imprensa/2013-agencia-de-noticias/releases/13032-asi-atualizacao-das-estruturas-de-ponderacao-a-partir-da-pof-2002-2003' },
    { title: 'IBGE — atualização pela POF 2008–2009', url: 'https://ftp.ibge.gov.br/Precos_Indices_de_Precos_ao_Consumidor/Sistema_de_Indices_de_Precos_ao_Consumidor/Notas_Tecnicas/atualizacao_das_estruturas_POF2008_2009.pdf' },
    { title: 'IBGE — atualização pela POF 2017–2018', url: 'https://www.ibge.gov.br/comunicados/25418-janeiro-de-2020-ipca-e-inpc-terao-estruturas-de-pesos-atualizadas.html' }
  ], referenceSourceIds: ['ibge'], comparison: { method: 'mean', changeMetric: 'percentage-points', homogeneous: true, explanation: 'Média aritmética das taxas anuais verificadas; não representa a inflação acumulada entre anos.' }, trend: 'attention', status: 'verified', updatedAt: '2026-12-28', observations: ipcaObservations },
  { id: 'basic-prices', name: 'Comparativo de preços de itens básicos', category: 'Inflação', unit: 'R$ por unidade indicada', periodicity: 'Mensal', annualMeasure: 'Não aplicável; estimativas mensais.', description: 'Estimativas mensais de preços de dez itens básicos.', interpretation: 'Permite acompanhar os preços estimados por produto; as unidades de venda diferem.', methodology: 'Estimativas fornecidas a partir de preços de referência do DIEESE em São Paulo, maio de 2019, e das variações do grupo Alimentação no Domicílio do IPCA/IBGE, distribuídas por uma taxa mensal equivalente composta.', limitations: 'Estimativas não verificadas e suavizadas; não representam preços mensais observados para cada produto nem uma série oficial do IPCA.', methodologicalChanges: 'Não informadas no arquivo fornecido.', referenceSourceIds: ['dieese', 'ibge-sidra', 'ibge-ipca-inpc'], comparison: { method: 'unavailable', changeMetric: 'none', homogeneous: false, explanation: 'Estimativas não verificadas não são comparadas entre governos.' }, trend: 'neutral', status: 'preliminary', observations: [] },
  { id: 'unemployment', name: 'Taxa de desemprego', category: 'Mercado de trabalho', unit: '% da força de trabalho', periodicity: 'Mensal, em trimestres móveis (PNAD Contínua)', annualMeasure: 'Agregação anual ainda não definida; série não disponível.', description: 'Proporção da força de trabalho desocupada, segundo a PNAD Contínua.', interpretation: 'Descreve desocupação entre pessoas na força de trabalho, não toda a população sem trabalho.', methodology: 'Definir a agregação anual e manter população e períodos equivalentes.', limitations: 'Não resume informalidade, subutilização ou qualidade dos postos.', methodologicalChanges: 'Não registradas; conferir revisões antes de comparar.', referenceSourceIds: ['ibge'], comparison: { method: 'unavailable', changeMetric: 'percentage-points', homogeneous: false, explanation: 'A agregação anual ainda precisa ser definida e conferida.' }, trend: 'positive', status: 'pending', observations: [] },
  { id: 'debt', name: 'Dívida Bruta do Governo Geral (DBGG)', category: 'Contas públicas', unit: '% do PIB', periodicity: 'Mensal', annualMeasure: 'Posição de dezembro; 2026 é parcial, referente a outubro.', description: 'Dívida Bruta do Governo Geral em proporção do PIB.', interpretation: 'Relaciona o estoque da dívida ao PIB; pode variar por dívida ou denominador.', methodology: 'Posições de dezembro informadas no CSV; 2026 apresenta a posição parcial de outubro. Os valores foram conferidos nas séries SGS indicadas.', limitations: 'Não representa dívida líquida e depende do PIB usado no denominador. O valor parcial de 2026 não é um fechamento anual.', methodologicalChanges: 'O CSV indica mudança metodológica em 2008: série SGS 4537 até 2007 e série 13762 a partir de 2008. A quebra impede comparação direta entre os dois períodos.', referenceSourceIds: ['bcb'], comparison: { method: 'endpoints', changeMetric: 'percentage-points', homogeneous: false, segments: [{ startYear: 2003, label: 'SGS 4537 · até 2007' }, { startYear: 2008, label: 'SGS 13762 · desde 2008' }], explanation: 'Valor final e variação entre o primeiro e o último valor verificado disponível, em segmentos metodológicos separados. A variação não mede necessariamente a mudança desde a posse.' }, trend: 'attention', status: 'preliminary', updatedAt: '2026-12-29', observations: publicDebtObservations },
  { id: 'primary', name: 'Resultado primário', category: 'Contas públicas', unit: 'R$ bilhões', periodicity: 'Mensal', annualMeasure: 'Acumulação anual e abrangência institucional ainda a definir.', description: 'Diferença entre receitas e despesas primárias, sem juros da dívida.', interpretation: 'Superávit ou déficit primário não equivale ao resultado fiscal incluindo juros.', methodology: 'Definir abrangência institucional, valores nominais ou reais e manter o mesmo conceito.', limitations: 'Abrangência, inflação e eventos extraordinários afetam a comparação.', methodologicalChanges: 'Não registradas; conferir revisões antes de comparar.', referenceSourceIds: ['tesouro'], comparison: { method: 'unavailable', changeMetric: 'none', homogeneous: false, explanation: 'Abrangência e tratamento dos valores ainda precisam ser definidos.' }, trend: 'attention', status: 'pending', observations: [] },
  { id: 'selic', name: 'Taxa Selic', category: 'Economia', unit: '% a.a.', periodicity: 'Meta definida a cada decisão do Copom', annualMeasure: 'Média anual ou posição de dezembro ainda não definida.', description: 'Meta para a taxa básica de juros definida pelo Copom.', interpretation: 'É uma taxa de referência, não necessariamente o custo de crédito de cada operação.', methodology: 'Definir se a medida anual é média ou posição de fim de período.', limitations: 'A meta pode mudar durante o ano e não mede isoladamente as condições de crédito.', methodologicalChanges: 'Não registradas; conferir revisões antes de comparar.', referenceSourceIds: ['bcb'], comparison: { method: 'unavailable', changeMetric: 'percentage-points', homogeneous: false, explanation: 'A agregação anual ainda precisa ser definida e conferida.' }, trend: 'neutral', status: 'pending', observations: [] },
  { id: 'income', name: 'Rendimento real habitual', category: 'Mercado de trabalho', unit: 'R$', periodicity: 'Mensal, em trimestres móveis (PNAD Contínua)', annualMeasure: 'Agregação anual, população e deflator ainda a definir.', description: 'Rendimento habitual real do trabalho, conforme a PNAD Contínua.', interpretation: 'Descreve rendimentos de trabalho da população de referência, não toda a renda domiciliar.', methodology: 'Definir agregação anual, população de referência e preços constantes.', limitations: 'Mudanças na composição dos ocupados afetam a comparação; o valor depende do deflator.', methodologicalChanges: 'Não registradas; conferir revisões antes de comparar.', referenceSourceIds: ['ibge'], comparison: { method: 'unavailable', changeMetric: 'percent', homogeneous: false, explanation: 'Deflator, população e agregação anual ainda precisam ser definidos.' }, trend: 'positive', status: 'pending', observations: [] },
  { id: 'investment', name: 'Formação Bruta de Capital Fixo (FBCF)', category: 'Investimentos', unit: '% do PIB', periodicity: 'Trimestral', annualMeasure: 'Proporção anual da FBCF em relação ao PIB.', description: 'Formação bruta de capital fixo em proporção do PIB, medida de investimento na economia.', interpretation: 'Relaciona a formação de capital fixo ao PIB, sem descrever toda a qualidade do investimento.', methodology: 'Usar conceitos compatíveis das Contas Nacionais e registrar revisões.', limitations: 'A proporção depende do PIB e não informa a produtividade dos investimentos.', methodologicalChanges: 'Não registradas; conferir revisões antes de comparar.', referenceSourceIds: ['ibge'], comparison: { method: 'mean', changeMetric: 'percentage-points', homogeneous: false, explanation: 'Média aritmética das proporções anuais, não participação acumulada.' }, trend: 'neutral', status: 'pending', observations: [] }
];

export const EVIDENCE: Evidence[] = [
  { id: 'ev-1', title: 'Crescimento econômico', summary: 'A série de PIB permitirá observar expansão e desaceleração, mas não identifica sozinha as causas do resultado.', type: 'context', indicatorId: 'gdp', sourceIds: ['ibge'], status: 'pending' },
  { id: 'ev-2', title: 'Sustentabilidade fiscal', summary: 'A trajetória da dívida deve ser lida junto com juros, resultado primário, crescimento nominal e composição das despesas.', type: 'attention', indicatorId: 'debt', sourceIds: ['bcb','tesouro'], status: 'pending' },
  { id: 'ev-3', title: 'Mercado de trabalho', summary: 'Desemprego baixo não basta: avaliar informalidade, subutilização, rendimento real e participação na força de trabalho.', type: 'favorable', indicatorId: 'unemployment', sourceIds: ['ibge'], status: 'pending' }
];

export const PHASES: StudyPhase[] = [
  { id: 'economy', title: 'Economia e situação fiscal', description: 'PIB, inflação, emprego, renda, dívida, resultado fiscal, juros e investimento.', status: 'current' },
  { id: 'social', title: 'Políticas sociais e serviços públicos', description: 'Saúde, educação, pobreza, desigualdade, habitação e assistência social.', status: 'upcoming' },
  { id: 'security', title: 'Segurança, integridade e gestão', description: 'Violência, transparência, controle, eficiência administrativa e corrupção.', status: 'upcoming' },
  { id: 'foreign', title: 'Política externa e desenvolvimento', description: 'Relações internacionais, comércio, meio ambiente, indústria e infraestrutura.', status: 'upcoming' },
  { id: 'institutions', title: 'Instituições e balanço final', description: 'Democracia, relação entre poderes, promessas, entregas e síntese comparativa.', status: 'upcoming' }
];