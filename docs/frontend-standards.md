# Padrões de Frontend

## 1. Organização sugerida
A estrutura final deve respeitar o projeto existente. Como ponto de partida:

```text
src/app/
  core/                 # infraestrutura singleton: auth, interceptors, guards
  shared/
    ui/                 # componentes realmente compartilhados
    pipes/
    directives/
  layout/               # shell, navegação e layouts
  features/
    <feature>/
      pages/            # componentes associados a rotas
      components/       # componentes privados da feature
      services/         # integração/orquestração da feature
      models/           # tipos e contratos
      <feature>.routes.ts
```

Não criar pastas vazias ou camadas sem necessidade. Um componente reutilizado apenas dentro de uma feature pode permanecer nela.

## 2. Critérios para extrair componentes
Extrair quando houver uma ou mais condições:
- bloco visual/interativo com responsabilidade própria;
- repetição real em mais de um local;
- complexidade que prejudique compreensão;
- necessidade de teste isolado;
- unidade de interface com API clara.

Não extrair apenas para reduzir linhas ou por existir um elemento HTML.

## 3. Tipos de componentes
- Page/container: conecta rota, estado e serviços.
- Feature component: implementa uma parte específica da funcionalidade.
- Shared UI: elemento genérico, estável e usado por múltiplas features.
- Layout: estrutura de navegação e composição de páginas.

## 4. Estado e dados
- Estado local simples: Signals.
- Estado derivado: computed.
- Streams e integração reativa: RxJS quando adequado.
- Estado global: somente quando compartilhamento e ciclo de vida justificarem.
- HTTP: serviços tipados, com tratamento consistente de erros.

## 5. Formulários
Definir validações, mensagens, estados de submissão e prevenção de envio duplicado. Preferir Reactive Forms quando a abordagem de formulários do projeto assim determinar; adotar Signal Forms somente se a versão instalada e maturidade do projeto justificarem.

## 6. Design
Reutilizar tokens e componentes. Definir breakpoints coerentes com o produto. Garantir estados, acessibilidade e consistência entre telas.
