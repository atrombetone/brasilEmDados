# Brasil em Dados — MVP

Aplicação Angular privada para organizar um estudo independente sobre governos brasileiros (2003–2026).

## Requisitos

- Node.js LTS compatível com Angular 20
- npm
- Angular CLI (opcional; os comandos npm já usam o CLI local)

## Executar

```bash
npm install
npm start
```

Abra `http://localhost:4200`.

## Publicar no Apache

Execute `npm run build` e publique o conteúdo de `dist/brasil-em-dados/browser`, incluindo o arquivo oculto `.htaccess`, na raiz do site. O Apache precisa ter `mod_rewrite` habilitado e permitir as diretivas de reescrita no diretório (`AllowOverride FileInfo` ou equivalente). O arquivo encaminha URLs que não correspondam a arquivos ou diretórios existentes para o `index.html`.

Para publicar em um subdiretório, gere o build com o caminho correspondente, por exemplo: `npm run build -- --base-href /brasil-em-dados/`, e publique o conteúdo da pasta `browser` nesse subdiretório.

## Estrutura

```text
src/app/
  data/       # dados manuais: governos, indicadores, evidências e fontes
  models/     # contratos TypeScript
  app.component.ts
  app.component.html
src/styles.css
```

## Decisões do MVP

- Angular standalone.
- Apache ECharts para gráficos.
- Dados locais tipados; sem backend e sem coleta automática.
- O seletor de navegação alterna as áreas do estudo.
- Catálogo de indicadores com busca.
- Fontes externas abrem em nova aba.
- Os gráficos iniciais são explicitamente demonstrativos.

## Atenção aos dados

O indicador **Comparativo de preços de itens básicos** utiliza séries locais em `src/app/data/basic-prices.ts`, copiadas de `data/estimativa_precos_10_produtos_2019_2026.csv`. Alterações no CSV exigem atualizar as séries locais. Segundo a metodologia fornecida, são estimativas mensais baseadas em preços de referência do DIEESE em São Paulo e nas variações do IPCA/IBGE, não preços mensais observados. Os valores são nominais e as unidades diferem entre produtos. Não são usados em comparações entre governos.

O indicador de **Dívida Bruta do Governo Geral** utiliza os dados locais de `src/app/data/public-debt.ts`, copiados de `data/divida_publica.csv` e conferidos nas séries SGS indicadas. O CSV registra mudança metodológica em 2008; a observação de 2026 é parcial, referente a outubro. Alterações no CSV exigem atualizar os dados locais. A comparação separa os segmentos metodológicos, exclui o ano de transição de 2016 e os dados preliminares, e não deve ser interpretada como comparação direta entre metodologias ou como causalidade.

Os valores usados no gráfico de PIB da visão geral são **sintéticos e meramente ilustrativos** para demonstrar o componente visual. Não são uma série oficial nem devem ser citados ou usados para conclusões. Consulte o status e a proveniência de cada indicador no catálogo.

Antes de preencher uma observação:
1. Consulte a fonte primária.
2. Registre o conceito exato, unidade e período.
3. Guarde a URL específica da tabela ou relatório.
4. Registre data de acesso e situação (verificado, preliminar ou demonstrativo).
5. Não misture séries com metodologias diferentes sem documentar a quebra.

## Próximas evoluções sugeridas

1. Criar formulário administrativo local para inserir/editar observações.
2. Adicionar importação CSV com validação.
3. Criar comparador de mandatos com regras para anos de transição.
4. Criar páginas de detalhe de indicadores com metodologia, notas e fontes por observação.
5. Adicionar exportação de gráficos e relatório PDF.
6. Se houver publicação em rede, implementar autenticação e autorização antes de disponibilizar dados privados.

## Privacidade

O MVP não possui servidor nem autenticação. Ele roda localmente em sua máquina. Se for publicado em hospedagem estática, o conteúdo será acessível a quem tiver acesso ao endereço, mesmo que o repositório de código seja privado. Para acesso realmente restrito, configure autenticação na hospedagem ou mantenha a aplicação apenas em ambiente local/rede protegida.
