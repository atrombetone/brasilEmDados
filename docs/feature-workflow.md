# Workflow de desenvolvimento de funcionalidades

## Fase 1 — Planejamento
Agente: Tech Lead Frontend
- Clarificar requisitos e critérios de aceite.
- Inspecionar a aplicação.
- Produzir requisitos e plano inicial.

## Fase 2 — Especialistas
Ordem sugerida:
1. UI/UX Designer: fluxo, telas, componentes, estados e acessibilidade.
2. Architecture Reviewer: estrutura, limites e componentização.
3. API Contract Reviewer: endpoints, DTOs, erros e autenticação.
4. Security Reviewer: ameaças e controles.
5. Tech Lead Frontend: consolida decisões, conflitos e plano.

A sequência pode ser reduzida quando uma especialidade não for relevante.

## Fase 3 — Aprovação humana
O usuário valida requisitos, fluxo, decisões arquiteturais, contratos e escopo. Não iniciar implementação de uma feature planejada sem essa validação, salvo pedido explícito.

## Fase 4 — Implementação
Agente: Frontend Developer
- Implementar em fatias verticais.
- Reutilizar componentes existentes.
- Criar testes junto com o código.
- Validar visualmente estados e breakpoints.

## Fase 5 — Qualidade
1. QA Engineer: cenários, testes e regressões.
2. Security Reviewer: revisão de mudanças sensíveis.
3. Code Reviewer: revisão independente do diff.
4. Tech Lead: consolida pendências e critérios de conclusão.

## Fluxo resumido
```text
Requisito
  -> Tech Lead
  -> UI/UX + Arquitetura + API + Segurança
  -> Tech Lead consolida
  -> Aprovação humana
  -> Frontend Developer
  -> QA
  -> Code Review
  -> Ajustes e conclusão
```

## Critério de pronto
- Critérios de aceite atendidos.
- Componentização justificada e sem duplicação evitável.
- Estados de tela implementados.
- Responsividade e acessibilidade verificadas.
- Testes relevantes aprovados.
- Lint/build aprovados quando disponíveis.
- Sem achados críticos/altos pendentes sem aceite explícito.
