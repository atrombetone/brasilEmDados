import { SourceReference } from '../models/study.models';

export const SOURCES: SourceReference[] = [
  { id: 'ibge', name: 'IBGE', institution: 'Instituto Brasileiro de Geografia e Estatística', url: 'https://www.ibge.gov.br/' },
  { id: 'bcb', name: 'Banco Central', institution: 'Banco Central do Brasil', url: 'https://www.bcb.gov.br/' },
  { id: 'tesouro', name: 'Tesouro Transparente', institution: 'Secretaria do Tesouro Nacional', url: 'https://www.tesourotransparente.gov.br/' },
  { id: 'ipea', name: 'IPEA', institution: 'Instituto de Pesquisa Econômica Aplicada', url: 'https://www.ipea.gov.br/' },
  { id: 'fgv', name: 'FGV IBRE', institution: 'Instituto Brasileiro de Economia', url: 'https://portalibre.fgv.br/' },
  { id: 'inep', name: 'INEP', institution: 'Instituto Nacional de Estudos e Pesquisas Educacionais', url: 'https://www.gov.br/inep/pt-br' },
  { id: 'fbsp', name: 'Fórum Brasileiro de Segurança Pública', institution: 'Fórum Brasileiro de Segurança Pública', url: 'https://forumseguranca.org.br/' },
  { id: 'dieese', name: 'DIEESE', institution: 'Departamento Intersindical de Estatística e Estudos Socioeconômicos', url: 'https://www.dieese.org.br/' },
  { id: 'ibge-sidra', name: 'IBGE (Sistema SIDRA)', institution: 'Instituto Brasileiro de Geografia e Estatística', url: 'https://sidra.ibge.gov.br/' },
  { id: 'ibge-ipca-inpc', name: 'IBGE (Indicadores IPCA / INPC)', institution: 'Instituto Brasileiro de Geografia e Estatística', url: 'https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256-indice-nacional-de-precosconsumidor-amplo.html' }
];