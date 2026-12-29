---
mode: agent
description: Executa code review crítico de um PR Angular 20+.
---

Use o agente Code Reviewer para revisar o diff atual.

Analise todos os arquivos alterados e contexto relacionado. Verifique:
- bugs, regressões e regras incompletas;
- componentização, duplicação e reutilização;
- arquitetura e acoplamento;
- Angular/TypeScript e compatibilidade com a versão instalada;
- segurança e exposição de dados;
- UX, responsividade e acessibilidade;
- performance e bundle;
- testes e configurações.

Reporte somente achados concretos com P0/P1/P2/P3, arquivo/linha, impacto, cenário e correção. Não faça alterações no código. Se não houver achados, informe o que foi analisado e limitações.
